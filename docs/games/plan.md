# THE GAMES — the owner's decisions, one pass at a time (the dated archive; the newest at the end)

## PW1 — THE PASSWORD: THE GAME (Nov 7 2026 — daily, ships OFF)
- THE PASSWORD (id `password`): a DAILY-ONLY solo Wordle-type. Two doors in a row — THE DOOR, then THE BACK ROOM — each a 5-letter word, 6
  guesses each (normal Wordle difficulty; trap words like _ATCH are allowed). ~4 min. No practice, archive or multiplayer mode.
- Score: doors opened first, then total guesses (lower = better). Missing door 1 ends the run. ONE comparable number: score = (2 − doorsOpened)
  × 100 + guessesUsed (a clean crack = 2…12; lower is better), tie-break = total time.
- THE SERVER JUDGES EVERY GUESS: the answers live ONLY on the server and are never sent to the phone until their door closes (solved or failed —
  then that door's word may be shown). A door never attempted is never revealed. A guess that isn't a real word is refused before it counts
  (the phone pre-checks against the public data/words/valid-5.json; the server checks again).
- Answers: a NEW SERVER-ONLY list (api/_data/pw/), never served, never imported by a page — NOT data/words/answers-5.json. Common, everyday
  5-letter words; no plurals, no past tenses, nothing obscure; kid-safe (no rude, adult, alcohol, drug, violent or gloomy words).
- The day's two words come from a SECRET SCHEDULE: the server's pepper (api/_lib/dailies.js dailySeed) orders the list; two words a day; no word
  repeats until the list is used up. Never computable from the date (the repo is public).
- Daily rules: one try a day (the 4 am Eastern streak day), resume after a refresh / app switch, never a restart. If the room starts a game
  mid-run, NOTHING is lost or counted (no clock, no open question): letters typed but not sent are cleared, and the run resumes on the same
  door / next guess. (THE DAILY MODULE owns the banner, the pause and the RESUME chip — later.)
- Board: a 6 × 5 grid of 58 pt tiles, the kit LETTER KEYBOARD below (keys ≥ 54 pt), the submit key reads ENTER, the delete key is a DRAWN icon
  (no "⌫" glyph — no emoji or text symbols as icons anywhere in the game).
- Marks (colour-blind house rule — never by colour alone): RIGHT = a solid --good tile + a thick bright bar along the bottom; CLOSE = an
  outlined --close tile (dark centre) + a small solid dot top-right; MISS = flat and dim. The keys show the same marks, smaller. Standard Wordle
  duplicate-letter rules.
- Looks: NIGHT = neon (this pass). DAY = "C1 clear morning sky" (PW2). The game draws no look switch: it reads the Settings look (kit look.js /
  LOOK_EVENT) and must re-theme live (PW2 builds the live swap; this pass keeps every colour in tokens so the day look drops in).
- Rewards (PW2): KEYHOLE emblem (any full crack), SAFECRACKER card (a low score — threshold set by simulation).
- The daily stays `on: false` until THE SWITCH-OVER (repo private first).

## PW2 — THE PASSWORD: THE POLISH (Nov 7 2026 — daily, still ships OFF)
- RENAMED: the first door is THE FRONT DOOR (was "THE DOOR") — THE FRONT DOOR → THE BACK ROOM, everywhere (UI, docs, tests, e2e, share line).
- NO PILLS (Ben, standing for the dailies): no rounded pill / capsule chips anywhere — door progress, stats, labels are drawn objects or plain
  neon type. Buttons use a modest corner radius, never a capsule.
- DOOR PROGRESS = two small DRAWN NEON DOORS (~34 × 44 pt) joined by a short line, text beside each: the door's name in small neon type + one
  line under it (opened → "4 GUESSES", current → "4 OF 6 LEFT", held → "HELD"). Locked = a dim outline; current = lit pink, gently pulsing;
  opened = swung ajar, warm light spilling out, green frame. One line at 390 wide. The old "DOOR 2 · THE BACK ROOM · 4 OF 6 LEFT" line is gone.
- THE END SCREEN: when the run ends the board + keyboard leave; one clean screen: the sign · the two doors · "YOU'RE IN" big neon (or "THE FRONT
  DOOR HELD" / "THE BACK ROOM HELD", sized to fit) · ONE big number ("7 GUESSES") with the time small under it — no stat boxes, no score line,
  no repeated numbers · both doors' MINI GRIDS side by side (marks incl. bar / dot, no letters) with each door's word under its grid · SHARE ·
  "NEXT PASSWORD IN 13:39:21" (to the next 4 am Eastern).
- SAFECRACKER card = cracking both doors in 6 guesses or fewer combined (≈ the best ~10% of runs; the simulation checks it). KEYHOLE emblem = any
  full crack. Awarded by the SERVER on finish, never the phone.
- SOUNDS: the dailies chat's picks (Downloads\grok\dailies-sfx\CLAUDE-SFX-REVIEW.md) are final.
- THE END SCREEN, Ben's iPhone review (the ADD-ON, Nov 7 — built as PW2's last group): the crack headline is WELCOME IN (big green neon); BOTH fail cases read
  LOCKED OUT (big red neon, the same size + weight — the door row says which door stopped you) — on the end screen, the share image, the docs, tests + e2e.
  No big number on a fail: one small line under LOCKED OUT ("6 GUESSES · 2:15"); the big number stays for WELCOME IN only. The door that stopped you
  reads LOCKED OUT in red (no "HELD" anywhere); a door never reached is just dim with NO label. No dev / status text on the end screen (a finish still
  saving shows nothing). NOT TOP-HEAVY: the result block (headline → number / line → mini grids → words) sits just under the door row, SHARE + the
  countdown together below it, the leftover space at the FOOT (390 / 402 / 430, both looks).

## CC1 — COAST CLEAR: THE GAME (Nov 7 2026 — daily, ships OFF)
- COAST CLEAR (id `coastclear`): a DAILY-ONLY solo Minesweeper-type. Slip a small boat across the night harbor past hidden patrol SEARCHLIGHTS;
  flags are BUOYS. Kid-safe (no rum-running). ~2–4 min. No practice, archive or multiplayer mode.
- Board: 9 × 12 (9 wide), ~18 searchlights, ~38 pt cells (fallback 8 × 11 at 42 pt if taps prove cramped). NO-GUESS boards only — a solver proves
  every board can be finished by pure logic, never a 50/50. Everyone gets the same board AND the same pre-opened safe area that day.
- THE SERVER KEEPS THE BOARD AND ANSWERS EVERY DIG: an unopened cell's content never reaches the phone. The phone shows the tap at once (the
  tile presses down) and the number pops in when the answer lands; taps never wait for each other (pipelined). Buoys are placed on the phone only
  (no server call). The clock runs on SERVER time.
- Moves: DIG (tap) reveals a cell — a 0 opens its whole calm area in one answer. FLAG via a big DIG / FLAG switch in the thumb zone, or long-press
  a cell. Tap a revealed number whose buoys are all placed to CHORD (open its other neighbours) — one call.
- SPOTTED: digging a searchlight = +30 s, keep going, the light stays shown; the 3rd spot ends the run. A win = every safe cell opened.
- Score = server time + 30 s per spot + 15 s per pause (lower = better); a caught run (3 spots) ranks below every finished run.
- If the room starts a game mid-run: the clock PAUSES on the server + a flat +15 s per pause (THE DAILY MODULE owns the banner / chip; this game
  records the pause and resumes cleanly).
- NO PILLS: the status (time, spots, buoys) is plain neon type + drawn objects, never capsule chips or stat boxes. NO EMOJI. No dev text on screen.
- Looks: NIGHT = neon harbor (this pass). DAY = a sunny harbor matching THE PASSWORD's "C1 clear morning sky" (CC2). Every colour in tokens; the
  game reads the Settings look and must re-theme live (CC2 builds the live swap).
- Rewards (CC2): LIGHTHOUSE emblem (any clear), GHOST RUN card (zero spots under a time set by simulation).
- The daily stays `on: false` until THE SWITCH-OVER.

## CC2 — COAST CLEAR: THE POLISH (Nov 7 2026 — daily, still ships OFF)
- COAST CLEAR's switch reads DIG / BUOY (kept).
- END SCREENS: the board + the DIG / BUOY switch leave. WIN = "COAST CLEAR" big green neon with the lighthouse beam sweeping behind it (the small
  top sign steps aside — the name never shows twice) · one big time ("2:41") · a small line ("0 SPOTTED" or "1 SPOTTED · +30 s"). CAUGHT (3rd
  spot) = "CAUGHT" big red neon · NO big time — one small line ("3 SPOTTED · 1:58"). Both: the finished harbor shrunk down (numbers, buoys, every
  searchlight revealed) · SHARE · "NEXT HARBOR IN 13:06:44" (to the next 4 am Eastern). No pills, never top-heavy.
- SHARE shows NO BOARD (everyone gets the same harbor — a picture would give the searchlights away): the headline, the time (or the caught line),
  three small drawn searchlight icons (lit per spot), neonspeakeasy.com + one plain line "COAST CLEAR #<n> · 2:41 · 0 spotted · neonspeakeasy.com"
  (#n from the same epoch as THE PASSWORD).
- GHOST RUN card = a clear with ZERO spots under a time set by simulation so ≈ the best ~10% of clean runs earn it. LIGHTHOUSE emblem = any clear.
  Both awarded by the SERVER from its record.
- COAST CLEAR: a CAUGHT run reveals every searchlight on its end screen (KEPT, Ben Nov 7 — a winner knows them all anyway; one try a day).
- FABLE REVIEW #1 (THE PASSWORD + COAST CLEAR) run read-only; its report: docs/games/review-dailies-1.md.

## DFIX1 — THE DAILIES: FABLE REVIEW #1's FIX PASS (Nov 7 2026 — both still ship OFF)
- A run keeps ITS OWN DAY: every daily call carries the `day` its `start` returned; the server accepts it for today or yesterday when the
  player has a start on that day — a run that crosses 4 am Eastern finishes on its own day.
- COAST CLEAR pauses are capped: at most 3 pauses a run AND at most 20 minutes paused in total; past either cap a pause is refused and the
  clock keeps running (+15 s per accepted pause, as before). (THE DAILY MODULE will also check the player's room really started a game.)
- THE PASSWORD's word list: the ADULT-VOCABULARY group from the review is cut (banal, trite, pithy, terse, fjord, segue, …). The MEAN words
  (taunt, snide, sneer, spite, catty, dorky, inane, vapid, …) and the GLOOMY words (gaunt, eerie, dingy, …) STAY (Ben's call).
- THROWAWAY PROFILES (for THE DAILY MODULE — NOT this pass): a daily only COUNTS (standing, THE BOARD, rewards, ranking) if the profile
  existed before that day's 4 am Eastern start; same-day new profiles can still play but don't rank / award; plus a per-IP limit on new
  profiles. (Chosen over the review's "3 counted matches" floor, which would block solo players.)

## DM1 — THE DAILY MODULE: THE ENGINE (Nov 8 2026 — every daily still ships OFF)
- OVERCLOCK 6 is DROPPED as a daily (Ben, Nov 8). Its built daily plug-in stays in the code, off and unused; THE DAILY MODULE does not wire
  it. The dailies are THE PASSWORD + COAST CLEAR, with a slot for a THIRD daily (TBD, built later).
- PLUG-AND-PLAY DAILIES: no fixed count anywhere. config.js#DAILIES drives the picker, the TODAY rows, the SCORES tabs, the dock badge, the
  sweep, SHARE TODAY (fits 1–6 rows), PERFECT WEEK and the daily XP cap. Adding a daily = its cartridge (D2) + one line in the list.
- THE SWEEP = finishing ALL of today's dailies (however many). The dormant achievement "THE TRIPLE" (catalog id the-triple, emblem emb-stars) is
  RENAMED "THE SWEEP" and counts today's dailies from the list (keep its id + emblem so nothing breaks).
- THE THROWAWAY GATE: a daily only COUNTS — standing, the everyone band, YOUR TABLE rank, THE BOARD, rewards — if the player's profile EXISTED
  BEFORE that day's 4 am Eastern start. A same-day new profile can still play (and keeps its streak / XP as usual) but its result doesn't rank
  or award. Plus a per-IP limit on new profiles and a per-player limit on daily calls.
- THE PASSWORD's word schedule is FROZEN (the order fixed once, so later list edits never reshuffle days already scheduled).
- THE ROOM WINS (server side): a daily pause is accepted only when the player's room really started a game.
- PENTHOUSE card = top 1% of a daily (DM2 builds the card — design "A · THE DIAL", drawn in code).
- The go-live switch exists but stays OFF until THE SWITCH-OVER (repo private first, then fresh reserves / schedules, then on).

## DM1 ADD-ON — THE DAILY SWITCH, CHANGED PLAN (Nov 8 2026 — Ben, via the city chat)
- THE GO-LIVE SWITCH can be flipped ON for everyone at ANY time — not tied to THE SWITCH-OVER (supersedes "stays OFF until THE SWITCH-OVER" above).
  Ben turns the dailies on for real while the repo is still PUBLIC (him + a few friends for months — the public code is an accepted risk); only
  later, when he tells people: the repo PRIVATE + a FRESH reserve. Owner-only, server-side: off → production refuses every daily, on → they answer.
- NOTHING SECRET IN THE REPO while public: THE PASSWORD's frozen schedule (and anything that would reveal a future day) lives ONLY in server-only
  database paths — never a committed file (a test checks every tracked file).
- A DEDICATED DAILY SECRET: the days (THE PASSWORD's word order, COAST CLEAR's boards) come from their OWN server secret, never the shared pepper —
  rotating it can never break tags, keys or anything else.
- ONE EASY RESEED COMMAND (`node scripts/dailies-reseed.mjs`): rotates the daily secret + rebuilds THE PASSWORD's schedule + COAST CLEAR's future
  boards from it, from the NEXT 4 am day — today's run and every past result untouched; safe twice; prints what it changed; a dry-run flag.

## DM2 — THE DAILY MODULE: THE SCREENS (Nov 8 2026 — the dailies still ship OFF; the owner's switch turns them on)
- PERFECT WEEK = THE SWEEP on 7 days IN A ROW (any 7 consecutive daily-days, not tied to a weekday). Card art = card-perfect-week-backup.png.
- THE SWEEP bonus = +10 XP on the day every daily is finished (on top of DAILY_XP 15 each), once a day.
- PENTHOUSE = top 1% of a daily's COUNTING finishers that day: rank ≤ max(1, floor(n × 1%)) AND n ≥ 50 (BAND_MIN) — dormant until a day
  has 50 counting finishers. Card = design "A · THE DIAL", drawn in code.
- SCORES → ALL TIME is HIDDEN until BOARD 2.0 fills it (no empty tab, no "coming soon"); THE BOARD stays on the title dock until then.
- Same-day new profiles see one quiet line on their result: "YOUR SCORE COUNTS FROM TOMORROW".
- COAST CLEAR's PRACTICE HARBOR: a fixed 5 × 5 board shown the first time a player opens COAST CLEAR — three guided steps (tap a cell · what a
  number means · place a buoy), then "YOU'RE READY"; skippable; never scored; never the day's board. Any daily can declare a lesson like it.
- The title dock gains DAILY: [ JOIN ring ] [ pill: DAILY · BOARD · GAMES · YOU ] [ HOST ring ] (4 icons — the max at today's sizes).
  BOARD 2.0 later moves THE BOARD inside DAILY → SCORES → ALL TIME and FRIENDS takes its slot (the city chat's decided final dock).

## DM2 ADD-ON — THE RESEED SERVER-SIDE (Nov 8 2026 — the city chat)
- No Vercel setting is needed: DAILY_SECRET is optional (else a random key is made + stored in the database). Ben does nothing.
- THE RESEED runs SERVER-SIDE (the owner's rule: service-account keys NEVER go on his PC): /admin → THE DAILIES → RESEED · PREVIEW (the dry run)
  → RESEED NOW (a second tap) — the same reseedDailies(), audited like the switch. scripts/dailies-reseed.mjs stays for the emulators + tests only.

## FABLE REVIEW #2 — THE DAILY MODULE (Nov 8 2026 — read-only; the dailies still ship OFF)
- Nov 8: All six daily cards APPROVED in THE LAB by Ben: SAFECRACKER, KEYHOLE, GHOST RUN, LIGHTHOUSE, PERFECT WEEK, PENTHOUSE (THE DIAL).
- Nov 8: FABLE REVIEW #2 (read-only) reviews THE DAILY MODULE; its findings + Ben's iPhone notes on DM2 become the fix pass DFIX2. The dailies
  stay OFF until DFIX2 lands; then Ben flips the switch. The report: docs/games/review-dailies-2.md.

## DFIX2 — THE DAILIES FIX PASS (Nov 8 2026 — FABLE REVIEW #2's fixes + SLIM CARDS ON SCORES; the dailies still OFF until Ben flips the switch)
- Nov 8 — FABLE REVIEW #2's five questions, Ben: "go with all of his recommendations":
  1. Throwaways can still LEARN today's answers: ACCEPTED while the site is Ben + friends; when public → no reveal for a non-counting (same-day) run.
  2. PENTHOUSE is decided at the DAY'S CLOSE, against the day's final counting finishers — closed lazily by the first /api call after 4 am Eastern (no cron).
  3. THE ROOM WINS needs 2+ real players dealt into the started game (a room of one can't pause a daily).
  4. The host's "1 PLAYER IS MID-DAILY" line reads a flag on the player's room node (no polling, zero invocations) — a rules change; Ben re-publishes the rules.
  5. RESEED: the day cache is keyed by the day and cleared on reseed (the one-line clear in pickDay).
- Nov 8 — SLIM CARDS EVERYWHERE A PLAYER LIST SHOWS (Ben: "they look so good, we need to start using them"). The dailies' SCORES → YOUR TABLE uses them from DFIX2 on.
- BEFORE PUBLIC (not now): repo private + RESEED; no reveal for a non-counting run; batch COAST CLEAR's digs before ~350 players a day (Hobby's 1M invocations); dly/ cleanup before ~500 players a day.

## DFIX3 — THE DAILIES' FIRST-PLAY FIXES (Nov 8 2026 — the dailies LIVE; Ben's iPhone notes + two /admin fixes)
- Nov 8 — THE DAILIES WENT LIVE (Ben: rules re-published, switch ON). First real plays: THE PASSWORD fine; COAST CLEAR good but the DIG LAGS; the practice harbor glitched → CUT.
- Nov 8 — COAST CLEAR's lesson → a ONE-TIME HINT: one line under the board on a player's FIRST COAST CLEAR only ("EACH NUMBER = SEARCHLIGHTS TOUCHING THAT SQUARE"), once per player across devices.
- Nov 8 — THE PREMIUM TICKET: the DAILY screen's tickets become real admission tickets — paper grain (ambientCG Paper001, CC0), a punched stub, a serial "Nº MMDD", an ADMITTED stamp instead of the check circle, a lift shadow; night: neon edge + foil sheen. SHARE TODAY's image is rebuilt from the same ticket (date + streak flame), no spoilers.
- Nov 8 — /admin → THE DAILIES gets a stats block (started / finished per daily, today + 7 days) + TODAY'S PLAYERS with ADD FRIEND (the normal friend request); the admin page gets "‹ BACK TO THE CITY".
- Nov 8 — Card motion pausing while scrolling = SCROLL-PAUSE (VAULT 1B), kept on purpose.
- Nov 8 — DFIX3 ADD-ON (Ben, from the LIVE SCORES screenshot): YOUR FRAME on SCORES hugs the slim card exactly (drawn on the strip's own box, both looks); the empty-table hint ONCE at the foot of SCORES in the house small-caps ("ADD FRIENDS BY THEIR NAME TAG — THEIR SCORES LAND HERE"), never inside a panel; a table of ONE = the card alone, no rank (ranks from the second finisher); the DAILY screen's music button by day = light glass + the day text colour, at the screen's corner, clear of the title at 390 + 430 (night unchanged).
- Nov 8 — DFIX3 ADD-ON (Ben + the city chat): THE FADE ON LEAVING — site-wide, in the SHARED audio engine (js/audio/engine.js): every sound path ends on ONE MASTER gain; on hidden / pagehide / freeze the master ramps to 0 ON THE AUDIO CLOCK (scheduled synchronously — iOS may freeze the page's JS right after pagehide), the suspend follows ~110 ms later; back on screen (visible / pageshow / resume) the context resumes and everything ramps up from 0 (~150 ms) — never a jump to full. THE DIRECT PATH's plain <audio> (iOS ignores its volume) is paused at the start of the fade, the graph's voices after it. The clock watch, the unlock, the retries + the rebuilds unchanged. (The short high hum on leaving Safari = the old instant suspend mid-buffer.)

## PRISM DROP — THE REWORK PLAN (the owner's decisions, Nov 1–9 2026)
- WHAT STAYS: the pure engine (rotation + kicks, 7-bag, the 1/120 s tick, lock delay, hold, twists, back-to-back, combos, perfect clears), the battle netcode (identical pieces, own board per phone, attacks + delays, the 3 s save / restore), the musical SFX on the song's beat + key, the tests. The look, the layout and the clarity are reworked.
- PASSES (~3–4 h each): PD-1 layout + controls · PD-2 battle (auto-target, rising ghost rows, callouts, the tip, KO → Call the Winner → spectating, SURVIVAL, the 3 cards) · PD-3 the night look · PD-4 the day look · PD-5 finish (the beat fix, the day songs, holiday touches, polish). Then PRISM DROP's own FABLE REVIEW (the game: rules, edge cases, the phone look, both looks) + its fixes; FR7 later checks the console hookups. NO PRISM DROP DAILY.
- LAYOUT "MAX BOARD": the board fills almost the whole upright iPhone, blocks ~33 pt (was ~25). HOLD + NEXT float as slim, slightly see-through panels inside the board's empty top corners (pieces passing under them stay readable). The other players = a SLIM RAIL beside the board: colour + stack height + a KO mark + a highlight when you hit them. No side columns; the stats leave the screen.
- THE CORNER BUTTONS: the site-wide rule (OC8) — ☰ TOP-LEFT, music TOP-RIGHT, the shared buttons; PRISM draws nothing of its own up there. Its top line (mode + players left, the world's name) sits BETWEEN them (var(--cb-room) both sides) and shrinks to fit. The board starts below that row, with the real safe areas.
- CONTROLS: the gestures stay exactly as they are (the owner: "the controls are really good"). SLAM = a premium glossy RED PUSH BUTTON, "SLAM" in white, a chrome bezel, a real press-down (light + sound), at the foot of the rail, never over the board; an in-game CONTROL, not a shell button (visually distinct from a shell DANGER button); the red push button in BOTH looks. The LEFT slam setting MIRRORS the rail + SLAM to the left of the board. THE BUTTONS SCHEME stays (Settings → GESTURES / BUTTONS): in BUTTONS mode only, the board shrinks to fit the button bar under it; GESTURES (the default) gets the full MAX BOARD.
- SIMPLIFIED BATTLE (PD-2): the one rule = "Clear lines to attack your friends." Incoming junk = RISING GHOST ROWS (ghostly rows creep up from the bottom, glowing + shaking as a warning, then go solid; clear in time and they SHATTER) — no red bar. TARGET automatic (whoever is hitting you, else a random opponent; no button). Badges / KO bonuses stay behind the scenes, no panels. Short callouts: "+4 → DANA", "BLOCKED!", "TWIST +2", "KO" (shared --good / --close tokens where they mean right / close). A one-time first-match tip, one line: "Clear lines to attack your friends."
- MODES: BATTLE (main) · SCORE RUSH (as is) · SURVIVAL (new, optional host mode: no attacks, junk rises for everyone at the same pace, last one standing wins).
- KO + SPECTATING: KO card → Call the Winner (10 s, big tap targets, a countdown ring) → SPECTATE: the two leaders' boards big (the one in danger outlined, "DUEL SOON" in the header), one line for the rest. Chat opens for knocked-out players.
- THE CARDS (THREE, no more): FIRST KO (common: knock out a player in BATTLE) · PERFECT CLEAR (rare: empty your whole board, any mode) · COMEBACK (top tier: win a BATTLE after your stack reached the danger zone). Hero art middle → middle-right on the slim strip, through THE CARD LAB.
- THE CONSOLE HOOKUPS: the podium = the console's (slim cards, results list from 4th, XP box, card reveal, BACK TO THE ROOM); PRISM draws ONLY finalScene(el, game, state); ACCENT = PRISM's colour; the console's winner sting (no OWN_VICTORY_SOUND). Any player name PRISM shows opens THE PLAYER PAGE (profile/player-page.js#openPlayer) — never during live play. THE BOARD's PRISM DROP tab (SCORE RUSH best, KNOCKOUTS, wins, win rate) keeps being fed through match-report.js / boards.js; XP only through core/progress.js#payXp. Mid-game standings stay light rows.
- THE LOOKS (the owner's bar: top tier, crisp, extremely impressive). The switch ALREADY EXISTS: THE GAME LOOK (body[data-look], kit/look.js — AUTO · DAY · NIGHT in ☰ → Settings, per device, read LIVE; PRISM draws no switch). Same rules in both. No auto-flipping between looks mid-match.
  - NIGHT (PD-3): neon tubes — solid dark cores, crisp hot edges in each piece's colour; the 5 WebGL worlds stay (one per song × 3 variants) but CALMER / dimmer behind the board; the neon palette shifts per world. A real BLOOM pass (GPU), a falling piece casts coloured light on the well + nearby blocks, a landing PULSE, a SLAM light trail + impact sparks, line clears = light races along the rows then shards + sparks (bigger clears = bigger shows; 4 lines = a full-board flash; combos build intensity). Effects ~0.5 s, never cover the stack or hide incoming junk; "Reduced effects" tones them down.
  - DAY (PD-4): a COLORING BOOK — crayon, extremely high quality, truly drawn-looking. Waxy crayon fill with strokes + paper grain showing through, a bold slightly wobbly outline in a darker shade; several pre-drawn variants per colour; readability first. The PAPER rotates per match (notepad, graph paper, construction paper, a coloring page). Each song's world appears as a FAINT crayon doodle behind the board (sunset = striped half sun over a road, city = a skyline in the rain, crystal = crystals, nebula + aurora to match). Landing = a little "boing"; line clears = scribbled out into crayon crumbs; junk = grey pencil-sketch ghost rows. Callouts in Permanent Marker (Google Fonts, SIL OFL 1.1 — free for this use; self-host the woff2 in assets/fonts/prism/ + its OFL.txt + a CREDITS line) with a crayon texture. Paper = CC0 (https://opengameart.org/content/cc0-pbr-paper-textures; compressed small). Crayon drawn in code.
  - LOOK SYSTEM: a look = block drawings + effects + sounds behind one interface (no engine changes), so future looks can become Progression unlockables later (not built now).
- RESOLUTION + SPEED: "3× where it shows" — the board, the pieces' edges, text + SLAM at the iPhone's FULL 3×; glow / bloom / the world at reduced resolution; the quality tiers step the board to 2× if a phone can't hold 60 fps. A MEASURED 60 fps on a mid-range phone is a requirement. Reviews at 390 / 402 / 430 (+ 1440×900 once).
- LOADING: thin meta + lazy logic, ≤ 1.5 MB preload; the match never waits for a whole song file; the kit's 3-2-1 + timer where they match. The console pauses the city during a match.
- MUSIC: NIGHT = the existing 5 synth songs, unchanged. DAY (PD-5) = five lo-fi songs; the HOST's look at match start picks the room's set (stored in the game; every phone hears the same song, each still draws its own look): Roof Tops → sunset, Summer Felt Longer Then → city, The Last Long Day → crystal, Feeling Human Again → aurora (all HoliznaCC0, CC0 1.0, originals in Downloads\grok\PrismDay — never edit them) + the owner's City song c2-day8 → nebula (from his original day/day8.mp3 if still in Downloads, else audio/music/c2-day8.mp3 with NO second lossy re-encode). Measured by Claude (chat): 80.00 / 80.00 / 83.0 / 79.00 / 110 BPM. Through scripts/build-prism.py as their own ids with look: 'day' + a hand-set doodle world; loudness-matched (~−14 LUFS, −1 dB true peak) in the encode only; the build stops + reports if its tempos disagree; battle crossfades start at a song's last strong beat; an optional per-song cue-in instead of editing a file.
- FIXES FOUND IN THE REVIEW: THE BEAT (PD-5) — the visuals run on the server clock, the song on the audio clock, iPhones don't report speaker delay → bring in the city's measured-lead approach (core/harbor-beat.js / speakerDelay). view.js (~1,100 lines) is split as part of the polish.

## PD-1 — LAYOUT + CONTROLS (Nov 9 2026)
- This pass: Group 0 (THE BOARD's top — docs/harbor/plan.md), the MAX BOARD + the corner row + HOLD / NEXT in the corners + the slim rail + the red SLAM button (LEFT mirrors rail + SLAM), the BUTTONS scheme's smaller board, the board at full 3×, the console's podium (finalScene + the player page on names), the preload, splitting view.js where it's touched (+ the regenerated preload graph). PRISM's pieces + worlds keep TODAY's look (PD-3 / PD-4 replace it); battle rules unchanged until PD-2.

## PD-2 — BATTLE MADE SIMPLE + SURVIVAL + SOLO (Nov 9 2026)
- SOLO: SCORE RUSH + SURVIVAL can be started by ONE player through the console's solo lane (meta SOLO: true → the streak + a small capped XP, never a win). BATTLE stays 2+ (hidden from the mode list in a room of one).
- SURVIVAL: no attacks; junk rows rise for everyone from the start, the same rows at the same moments on every phone (seeded): one row every 10 s, speeding up smoothly to one every 4 s (a typical game ~2–4 min). Last one standing wins; solo = survive as long as you can (score = time survived, then lines).
- SURVIVAL on THE BOARD: NO new board — its wins count toward PRISM DROP's wins + win rate.
- COMEBACK's danger zone (for the PD-5 card): your stack in the TOP 5 ROWS at any point of a BATTLE you go on to win — record that flag in the match from this pass.
- THE CARDS (FIRST KO, PERFECT CLEAR, COMEBACK) MOVED to PD-5 to keep PD-2 inside ~4 h. Record the facts they need from this pass (KOs, perfect clears, the danger-zone flag) in the match results.
- The rising ghost rows SHOW the existing pending-junk queue + its delay (the engine's attack math, cancelling + delays don't change).

## PD-3 — THE NIGHT LOOK (Nov 9 2026)
- PIECE COLOURS: each piece keeps its COLOUR FAMILY in every world (the long piece always cyan-ish, the square always yellow-ish… from today's JEWEL hues) so players recognise pieces by colour. Each WORLD shifts only the SHADE + the glow (warmer at SYNTH SUNSET, icier in CRYSTAL CAVE…), plus the well's edge, the sparks and the board frame. Never a full colour swap between songs.
- THE WORLD BEHIND THE BOARD: dimmed ~50 % behind the board only, under a soft dark glass; the world stays vivid at the top and in the edges around the board.
- SOUNDS: the effects reuse PRISM's existing synth SFX (in the song's key, on its beat) — no new sound files.
- Today's glass look stays as the DAY placeholder until PD-4 (body[data-look] = day → the glass look; night → NEON).

## PD-4 — THE DAY LOOK (Nov 9 2026)
- CRAYON COLOURS: the SAME colour families as night (the long piece cyan-ish, the square yellow-ish… from the JEWEL hues), in crayon shades, so a piece learned at night is recognised by day. The same hue-family test as PD-3.
- THE PAPER is picked per MATCH from the match's seed — the SAME page for everyone in the room — and changes match to match: notepad · graph paper · construction paper · a coloring page.
- The glass look (today's) is RETIRED as the day look: day = CRAYON, night = NEON. The light layer stays OFF by day.

## PD-5 SPLIT + PD-5A — THE SOUND (Nov 9 2026)
- PD-5 is SPLIT: PD-5A = the sound (the beat fix, quick-start songs, the day songs); PD-5B = the three cards + the polish. Then PRISM DROP's Fable review + its fixes.
- HOLIDAY TOUCHES are CUT from the rework: PD-5B builds only the HOOK (a look can take a holiday variant later in minutes); no holiday art now.
- COMEBACK's tier = EPIC (FIRST KO common · PERFECT CLEAR rare).
- THE NIGHT SONGS + their behaviour stay exactly as they are; the day set is added beside them.

## PD-5B — THE THREE CARDS + THE FINAL POLISH (Nov 9 2026)
- THE CARD ART (drawn in code, the OVERCLOCK cards' bar; the hero middle-right): FIRST KO (common) = a glowing block cracking apart into shards with a "KO" flash · PERFECT CLEAR (rare) = an empty, spotless well with a rainbow light sweeping through (the prism splitting light) · COMEBACK (epic) = a stack touching the red danger line at the top, one bright piece clearing it, light rising. Only Ben's APPROVED art ships (THE LAB).
- Ben's phone review of PD-1…PD-5A: all good; the day songs approved by ear; Feeling Human Again keeps its 35.7 s cue-in.
- The silent preview Ben found was the DAY-MATCH preview (prism-preview.html?look=day&set=day&n=5&stack=8&bot=1) — no tap-for-sound unlock there; The Last Long Day itself is fine. Every preview state that plays music gets the same "tap for sound" button as &beat=1.

## FABLE REVIEW — PRISM DROP (Nov 9 2026 — read-only)
- Nov 9: Ben APPROVED all three PRISM DROP cards in THE LAB (FIRST KO, PERFECT CLEAR, COMEBACK); FIRST KO keeps its burst (a moving common, accepted).
- Nov 9: DECIDED for the fix pass: the NIGHT songs are turned down at PLAYBACK to match the day set (~−14.4 LUFS) — a per-song gain value, the files untouched, the night behaviour otherwise unchanged.
- Nov 9: FABLE REVIEW (read-only) of PRISM DROP after PD-5B; its findings + the night-gain fix become the fix pass. The report: docs/games/review-prism-1.md.

## PFIX-A — THE PLAY-BREAKING FIXES (Nov 10 2026 — FABLE REVIEW's answers, Ben: "take the recommendations")
- A. LOCKS: once the 15 lock resets are spent, the piece locks AT ONCE the next time it touches down (no stall of any kind).
- B. DOUBLE KO: when the last boards go out in one tick, the winner = the board that went out LAST (its server stamp `at`); an exact tie → more rows sent, then join order. Never "no survivors" in a match of 2+.
- C. ANTI-CHEAT (PFIX-B): the cheap bounds of findings 6 + 7 + 9 (a rules change → RE-PUBLISH); no server replay now; PERFECT CLEAR in SOLO stays.
- D. AUTO-TARGET forgets an attacker after ~20 s (the KO credit's window) → the random pick.
- E. AWAY: a phone whose board is silent ≥ 30 s during play is OUT (the same 30 s as a lost signal), credited to nobody, the KO card says why (AWAY).
- The NIGHT songs are turned down at PLAYBACK to the day set's level (~−14.4 LUFS) — a per-song gain value, the files untouched.
- The fix work is split: PFIX-A (this) = MUST FIX 1–5 + D + the night gain + optional 18; PFIX-B = MUST FIX 6–7 (rules) + SHOULD FIX 8–10 + the worthwhile optionals.

## PFIX-B — ANTI-CHEAT RULES + THE SHOULD-FIXES + THE POLISH (Nov 10 2026)
- ANTI-CHEAT = question C's CHEAP BOUNDS (they narrow forgery, they don't replay the board): `sv` closed + bounded, a board frozen once out + outside `play`, attacks stamped by the server + one per piece + never at a player already out, KO credit only with a real recent attack, the award flags only from plausible numbers. PERFECT CLEAR in SOLO stays. A full server replay = a later pass, only if PRISM's scores ever matter to strangers.
- A RULES CHANGE → Ben re-publishes database.rules.json after this pass.
- OPTIONAL 21 (any signed-in user can read a room's boards) stays as designed — nothing secret there.

## HOLD'EM — THE PLAN (Nov 10 2026)
- HOLD'EM = Texas Hold'em, 2–8 players, one phone each, PLAY CHIPS ONLY (chips reset every match; no bankroll; nothing buyable becomes chips). No solo / no bots in v1.
- THE SERVER IS THE DEALER (HE2): it shuffles with a NEW server secret (never KEY_PEPPER), sends each phone only its own 2 cards, reveals the board, checks every action, settles pots. The host holds no cards.
- MODES: TOURNAMENT with a speed setting TURBO (DEFAULT) · STANDARD · DEEP, and CASH (an open session).
  - TOURNAMENT stacks: 1,500 (TURBO + STANDARD), 3,000 (DEEP). No antes.
  - BLIND LADDER: 10/20 · 15/30 · 25/50 · 50/100 · 75/150 · 100/200 · 150/300 · 200/400 · 300/600 · 500/1,000 · 700/1,400 · 1,000/2,000 · 1,500/3,000 · 2,000/4,000 · 3,000/6,000 · 5,000/10,000 (then ×2 per level).
  - LEVEL TIME: TURBO 2 min · STANDARD 6 min · DEEP 12 min. Target lengths at 6–8 players: TURBO ~15–20 min, STANDARD ~45–60 min, DEEP 2 h+.
  - SHOT CLOCK 20 s a turn + a 30 s TIME BANK per player per match (used only after the 20 s runs out).
  - CASH: 1,000 chips, blinds fixed 5/10, REBUY for 1,000 once you hit zero (between hands), late joiners sit in at the next hand, no timer; the host ends it → THE LEDGER: each player's net = final stack − everything bought in (rebuys included), plus hands played + the biggest pot. Chips only — no dollar signs, no rates, no "owes".
  - Tournament: no late joiners. Busted = KO card → spectate (chat open). No Call the Winner.
- SHOWDOWN: everyone still in shows automatically; when everyone folds, the winner may SHOW (optional).
- Beginner help: a plain hand label under your cards ("TWO PAIR · KINGS") + a rankings sheet. NO win-odds %.
- Bet controls (HE3): FOLD / CHECK·CALL / RAISE + one-tap presets with real amounts — before the flop MIN · 3× · ALL IN, after the flop ½ POT · POT · ALL IN; RAISE opens a slider. Pre-action toggles CHECK/FOLD and CALL ANY. Plain words, never "BB".
- Looks (later passes): 3 skins any player picks any time (NEON CASINO · COZY CABIN · CYBERPUNK APARTMENT), NO day/night; portrait = a tall stadium table filling the screen with uniform seats on the rail, + a sideways view. Approved art, chips + sounds wait in Downloads\grok\holdem\ for HE5.
- Passes: HE1 engine + sims → HE2 the server dealer → HE3–HE4 the table screen → HE5–HE6 skins → HE7 sideways → HE8 E2E + polish → HE9 Fable review → HE10 fixes. It goes live only by flipping its own playable switch when Ben says so.

## HE1 — THE ENGINE + THE SIMULATIONS (Nov 10 2026)
- TURBO's level time is TUNED 2 min → 90 s by the length study (scripts/holdem-sim.mjs, robots paced 3–8 s a decision): at 2 min the 6 / 8-player median was 22.2 / 24.6 min, at 90 s 18.5 / 19.7 (target 15–20). The ladder unchanged. STANDARD (45.5 / 53.7 min at 6 / 8) + DEEP (75.7 / 99.4 min — short of "2 h+") reported as they are, not tuned.
- The rule choices made in HE1 (docs/holdem.md "The rule choices"): the simple moving button; the odd chip to the first winner left of the button; simultaneous busts → the bigger starting stack places higher, equal starts share; AWAY = auto check / fold at once, still dealt in + posting, until 'back'; presets rounded to 5s, never below the legal minimum; a short all-in below the big blind → the next raise to at least two big blinds; CASH's END SESSION mid-hand waits for the hand (or voids it); a CASH rebuy also while a hand runs that the player isn't in.
- OPEN for Ben (before HE2): CASH has no clock, so a player who walks away stalls the table — a host "fold for them" / sit-out, or a long idle clock?

## HE2 — THE SERVER DEALER (Nov 10 2026)
- DEEP level time = 15 min (Ben; was 12). TURBO stays 90 s (HE1's tuning), STANDARD 6 min.
- CASH keeps the SAME 20 s shot clock + 30 s time bank as the tournament ("no timer" in CASH means no session END time, never no shot clock). In CASH the bank refills +5 s per hand dealt in, up to 30 s.
- AWAY in CASH = SAT OUT: after 2 timeouts in a row the player is skipped (not dealt in, posts no blinds) until they tap back in. In a TOURNAMENT, AWAY stays as HE1 built it (auto check/fold, still posts blinds).
- The host can NOT fold, sit out or act for another player — the clock handles walk-aways. The host's only extra powers: start the match, END SESSION (CASH).
- THE DEALER DESIGN: the server shuffles with crypto randomness; the deck + the full hand record live in a SERVER-ONLY node (rules: no client reads or writes); each player's 2 cards go to a PRIVATE node readable only by that player's signed-in uid; the public table is written ONLY by the server; every action goes through /api (an existing function — still 8). No new env var.
- THE POKE: everything time-based (a turn's deadline, the next street during an all-in run-out, the pause before the next hand, the next blind level) happens when a phone POKES the server and the server's OWN clock says the moment has passed. Never a client clock, never a client claim.
- PRE-ACTIONS (CHECK/FOLD, CALL ANY) are stored on the SERVER per seat, so they fire even when that phone is locked.
- END SESSION mid-hand waits for the hand to finish; "cancel the hand + refund" is a fallback only (not a normal button).

## HE3 — THE TABLE SCREEN A (Nov 10 2026)
- HE3's look = the REAL green felt (Downloads\grok\holdem\felt-green.jpg, a compressed copy), the NEON CASINO colours (black + gold plates and buttons, gold accent) and the REAL four-colour card faces drawn in code — not grey placeholders. Premium lighting, chips, rails, backdrops + the other skins = HE5–HE6.
- CHAT stays open the whole match; CHAT_CHIPS = NICE HAND · NO WAY · WELL PLAYED · UNLUCKY.
- LOOKS = ['night'] (the GAME LOOK setting shows locked while HOLD'EM runs) — HOLD'EM's 3 skins replace day/night.
- The dealer writes ONLY CHANGED fields (multi-path updates) — the ~5 KB whole-table write was the Firebase download cost; target a few hundred bytes for a typical action.
- The dealer keeps the room ACTIVE (rooms/{CODE}/meta/activeAt) on every write, so a 2 h DEEP match is never closed by the 1 h idle rule.

## HE4 — THE TABLE SCREEN B (Nov 10 2026)
- Ben's preview review: (1) the BOARD's position follows the player count — HEADS-UP: centred in the felt between the opponent and your buttons, cards ~64 pt; 3–4 players: raised toward the middle; 5–8: as in HE3. (2) the SIDE SEATS spread EVENLY from the top seat down to just above the pot line (≈ 20–25 % more space between them) — never onto the board or the buttons (portrait's limit; the sideways view, HE7, gets a fully even oval). (3) the NEON SPEAKEASY felt print a little more visible (still printed-in, never fighting the cards).
- Player lists use SLIM CARDS (the ledger + the end screen's places) — Ben's standing rule.
- A busted opponent's seat fades out; the table re-spreads at the START of the next hand (never mid-hand).
- CASH gets a LEAVE TABLE button (between hands only, a confirm; your stack counts at leave).
- The end screen's award chips: BIGGEST POT · MOST KOs (tournament) — computed from the server's record, shown only, no new cards/achievements.
- Carried from the city chat (as written): THE MUSIC WARM-UP, SMALLER (the last group) — this pass's final push carries the [harbor] tag.

## HE5 — SOUNDS + CHIPS + THE CASINO SKIN (Nov 10 2026)
- Ben's review of HE4: SPECTATING is a straight, level label (no tilt, no slanted dashed box); the betting area gets real breathing room (≥ ~12 pt between the preset row and the round buttons, the buttons spaced wider, YOUR bet chip on the felt ABOVE the action area — never on a button); the LEDGER's net = GREEN when up, RED when down, white at 0 (the shared --good / --bad colour tokens so the COLOUR-BLIND setting still works; the + / − signs stay).
- LEAVE TABLE (CASH) is ALWAYS available: between hands it leaves at once (confirm); during a hand you're in it becomes "LEAVE AFTER THIS HAND" (a server-side flag — the dealer applies it when the hand ends; tap again to cancel).
- THE AMBIENT BEDS ARE CANCELLED (Ben): no beds anywhere; remove any unused bed stubs.
- THE SOUNDS (Ben approved by ear on the audition page): the NEW real-recording set from Downloads\grok\holdem\sfx2\ (the MAIN picks — deal-b / chip-bet-b / all-in-b stay unused on Ben's PC): shuffle, deal, flip, fold, check, chip-bet, chip-raise, chip-stack, all-in, pot-win. KEPT from the first set (Downloads\grok\holdem\sfx\): your-turn, timer-tick, showdown, hand-win, knockout, blinds-up, champion.
- THE BALANCE Ben approved: the new set played at +7 dB (gain ~2.2) vs the kept stings at 1.0, through a soft limiter (DynamicsCompressor) on the SFX bus; the DEALS at about HALF that (~−6 dB from the new set's level) with a little rate (±4 %) + volume variety so 16 in a row never sound robotic. Everything else at its normal level.
- MUSIC = the LATE station (MUSIC: 'mood:late', already set in HE3) — no new music files.
- ONE winner sound: HOLD'EM plays champion on the tournament's end (OWN_VICTORY_SOUND: true → the console's sting is skipped).
- THE CHIPS = Grok's clay-chip art (6 colours, top + side), with three must-do fixes: a soft contact shadow + a thin rim / top-edge highlight on every chip (the GREEN chip must never vanish on green felt); lighting + a subtle sheen in code so they read as real clay; each chip's edge spots at a random offset + 0.5–1 pt jitter so a stack never looks like a barcode.
- NEON CASINO = the first skin built to the full premium bar; the SKIN SYSTEM is built so COZY CABIN + CYBERPUNK APARTMENT (HE6) plug in as data + art, no new code paths.

## HE6 — REAL CARDS + CABIN + APARTMENT + THE PICKER (Nov 10 2026)
- REAL-LOOKING CARDS (Ben): the faces read as "digital" (one big index + one big suit) — they must look like REAL playing cards while staying readable. Art SOURCED: Byron Knoll's "Vector Playing Cards" (PUBLIC DOMAIN — verify the licence from the official source; credit anyway), recoloured to the FOUR-COLOUR deck (spades black, hearts red, diamonds blue, clubs green; the classic two-colour toggle keeps the classic colours), court figures included.
  - YOUR TWO CARDS (big): FULL real faces — classic pip layouts (2–10), the real court art (J/Q/K), the index in BOTH corners (top-left + the rotated bottom-right) in a classic serif, card-stock paper (faint grain, warm off-white), thin border, rounded corners, a hair of edge thickness + a soft shadow.
  - BOARD CARDS: the same real-card styling, readable at board size — the big classic-serif index in two corners + a centre suit (pips only where they still read), paper, border, edge + shadow.
  - OPPONENTS' SHOWN CARDS (small): index + suit in the same style.
- THE SKIN PICKER: ☰ → Settings → a "TABLE" row with three small live thumbnails (NEON CASINO · COZY CABIN · CYBERPUNK APARTMENT); tap = the table changes LIVE (even mid-hand), saved per phone; default NEON CASINO; only the chosen skin's assets load.
- COZY CABIN + CYBERPUNK APARTMENT = data + art in HE5's skin system (no new code paths), each to NEON CASINO's bar.

## HE7 — SIDEWAYS + DESKTOP (Nov 11 2026)
- SIDEWAYS = Ben's exception for HOLD'EM: when the screen is wider than tall, the table becomes a WIDE STADIUM (rounded ends left/right) filling the screen; the 7 opponent seats FULLY EVENLY SPACED around the oval (no portrait compromise), YOU at the bottom centre; the board in the middle, the pot above it; your 2 cards bottom-centre over the rail with your plate; the action area (presets above FOLD / RAISE / CALL, the slider, the pre-actions, LEAVE) on the RIGHT, low, under the right thumb — never over the board, your cards or a seat.
- HEADS-UP sideways: the opponent top-centre, the board big in the middle.
- ROTATE ANY TIME: switching orientation mid-hand re-lays out instantly — no reload, no lost state, no replayed motion or sound; a motion in flight finishes in the new layout or snaps to its end.
- DESKTOP / any wide window uses the SIDEWAYS layout scaled to the window (centred, a sensible max size), the skin's SQUARE backdrop filling the rest — no more phone column. A tall narrow window still gets portrait.
- The skins' SQUARE backdrops (backdrop-casino.png / backdrop-cabin.png / backdrop-apartment.png from Downloads\grok\holdem\, compressed) are the sideways/desktop backdrops; only the chosen skin's loads.

## HE8 — TIMER + OWNER'S LIVE TEST + TOUGHNESS (Nov 11 2026)
- YOUR TURN TIMER (portrait): a gold bar across the TOP edge of your plate, draining over your 20 s; red-orange once it dips into your time bank; a soft plate pulse in the last 5 s (with the existing tick sound). Sideways keeps HE7's bar.
- THE OWNER'S LIVE TEST: while HOLD'EM is playable: false, a room HOSTED BY THE OWNER (the site's existing admin/owner identity — server-verified, never a client flag) can start HOLD'EM on the live site; it shows in that host's game list with a small "TEST" tag; guests in that room play normally. For everyone else nothing changes: it appears nowhere, and the dealer's start REFUSES any non-owner host while the game isn't playable. Flipping playable: true later simply opens it to all.
- REAL-WORLD TOUGHNESS: instant button feedback (pressed state at once, then the server's answer); a clean recovery after a lost signal mid-turn; sound resumes after an app switch; the SCREEN STAYS AWAKE (Wake Lock) while you're seated in a live match — released when you spectate, leave, the match ends, or the page hides.
- LONG NIGHTS: memory stays flat over a long match; nothing animates or redraws while the table is idle (battery).

## HE10 — THE FIX PASS + SWITCH ON (Nov 11 2026)
- Ben accepted the Fable review's recommendations. His decisions:
  - A1: the free pre-action is a TRUE CHECK — it checks if nothing is owed and CANCELS ITSELF if anyone bets (it never calls); CALL ANY stays its own toggle, labelled CALL ANY. HOW TO PLAY + the docs say so.
  - A7: a match COUNTS (XP / streak / wins) only after real play — CASH: ≥ 10 hands dealt AND ≥ 5 minutes; TOURNAMENT: ≥ 3 hands dealt. Below that the match ends normally but credits nothing (say so on the end screen in one quiet line).
  - A18: CASH — LEAVE then SIT BACK DOWN in the same session sits you down with the chips you LEFT WITH (no fresh 1,000 while you have banked chips); the ledger stays Σ net = 0.
  - A40: a CASH session's end plays CHAMPION for the session's biggest winner (net > 0); everyone else hears the end quietly. Still ONE winner sound.
  - A46: keep the standard poker words (rebuy, bought in, net, the ledger, time bank, high-roller, bet, bluff); change only "a new buy-in" → "a fresh 1,000 chips".
- A2 / B1: a HOLD'EM result exists ONLY from the dealer's own record (src: 'dealer'); the shared snapshot / room paths never credit a dealer game or a non-playable game.
- A17: delete END SESSION's unused "void the hand" path (the hand ends by itself on timeouts).
- When everything is fixed + green: HOLD'EM goes ON for everyone (config.js playable: true), the TEST tag disappears.

## PD-6 — THE SPARE-WIDTH COLUMN + THE SOLO PODIUM + TWO SOLO BUTTONS + THE SLAM's WEIGHT (Nov 13 2026)
- THE SPARE-WIDTH COLUMN: in Safari WITH its toolbars the board is HEIGHT-bound (10 × 20 square cells — it can't get wider without getting taller), so the spare width was split as empty strips both sides. Now the board sits at the outer margin and ALL the spare width (up to a cap) goes to the rail + SLAM column: SLAM ~56 pt, centred in the column at its foot; the rail tiles as wide as the column. When there's no spare (width-bound: fullscreen / a home-screen app / a narrow phone) it falls back to PD-1's 34 pt rail + today's SLAM. LEFT mirrors it.
- THE SOLO PODIUM FITS: the solo title is a HEADING, not a hero; YOUR LAST BOARD + the one slim card + its score line sit above the foot with NO "MORE BELOW" at 390 / 402 / 430 in Safari WITH its toolbars (the real visible height). OVERCLOCK's solo podium + a room-of-one podium too. The multiplayer podium is untouched.
- TWO SOLO BUTTONS (built GENERAL): a cartridge's meta.js may list `solo: [{ mode, label, sub }]` — the FIRST = the ONE pink MAIN tube, the rest plain neon tubes; the game card draws one tube per entry, each starting the solo room with that mode in its settings; a game with no list keeps the single PLAY NOW. PRISM DROP: SCORE RUSH · ONE SONG (main) + SURVIVAL · UNTIL YOU TOP OUT. THE DROP (the planned daily) is NEVER a button here — it stays a daily.
- THE SLAM's WEIGHT: a slightly heavier, deeper thud (still in the song's key, still quiet — felt more than heard) + a tiny BOARD KICK on impact (a 2–3 pt dip + spring back, ~0.1 s, transform only; OFF with Reduced effects + prefers-reduced-motion). iPhone Safari can't vibrate, so sound + motion carry the weight.
- NO "TIME!" moment at a SCORE RUSH song's end (Ben). THE ORDER (Ben): PD-6 → THE DROP A → THE DROP B → JAYWALK.
- ADD-ON (Ben, Nov 13 4:30 pm) — THE SOLO PODIUM SAYS WHAT IT PAID: a solo SCORE RUSH paid 0 XP and the podium didn't say why. Solo runs pay SOLO_XP (15) for the first SOLO_DAY_XP (4) a streak day (core/ranks.js#soloXp), then 0 — but the solo podium showed NO XP line.
  - ONE small line under the score on EVERY solo podium (PRISM DROP + OVERCLOCK, PLAY NOW + a room of one): "+15 XP · SOLO RUN · 3 OF 4 TODAY" while it pays; "TODAY'S SOLO XP DONE · MORE AT 4 AM" once it doesn't.
  - From the OUTCOME THE SERVER RETURNED — never computed on the phone. If /api's solo outcome doesn't carry today's solo count yet, add it to the response (no rules change, no new call); while the outcome hasn't arrived (offline / queued), show nothing rather than a guess.
  - It must fit with Group 2's podium fix: no MORE BELOW at 390 / 402 / 430 in Safari WITH its toolbars. No pill — plain text, the podium's small type.
  - e2e-playnow checks the line on a paying run AND on the 5th solo run of a day.

## THE DROP — PRISM DROP's DAILY (the owner's decisions, Nov 13 2026 — reverses Nov 3's "no PRISM daily": solo + SURVIVAL + a deterministic engine make it fair)
- A third daily, named THE DROP (the daily section only — never on a billboard), its OWN admission ticket (`ticket: 'drop'`) in its own colour (PRISM's accent, clearly distinct from THE PASSWORD + COAST CLEAR's).
- SURVIVAL only (a SCORE RUSH day maybe later). Everyone gets the SAME piece order + the SAME rising rows that day (the day's seed from THE DAILY SECRET — never the date, never the pepper). ONE counted run a day; score = TIME SURVIVED, lines break a tie. Practice any time with PLAY NOW (other seeds).
- A GUARANTEED END: THE DROP's rows follow SURVIVAL's 10 s → 4 s, then KEEP speeding up after ~4 min so even the best run ends by ~8 min (bounds the replay + the log).
- PAUSES: 3 PLAYER pauses a run (COAST CLEAR-style caps — 3 a run, 20 min in all), the BOARD HIDDEN while paused, the pause time server-timed. A REFRESH / resume COSTS one of the 3 (no checkpoint save-scumming). A ROOM start (THE ROOM WINS) pauses it too but does NOT use up the 3.
- CHECKPOINTS during the run: a refresh / a dead phone resumes from the LATEST checkpoint (never an older one); an abandoned run ends at its last checkpoint; DFIX1 holds (a run started before 4 am finishes on its own day).
- ANTI-CHEAT: the phone's INPUT LOG is REPLAYED by the server through the SAME pure engine with the day's seed + rows → the real time + lines, or REFUSED. THE SLOW-MOTION CHECK: wall-clock start → finish ≥ engine time − the server-timed pauses (+ a small tolerance). A human floor on input timings; the log's size capped; the replay measured + well under api/daily.js's 10 s. (It stops forged results; it can't stop a script that plays at human speed — accepted for friends.)
- ONE STORED SCORE: `better: 'high'`, = time in tenths × 1000 + lines — so YOUR TABLE, PENTHOUSE, the TOP x% band + DAILY POINTS all rank the same way.
- DAILY POINTS: a CAPPED curve in core/daily-points.js (a better time never fewer points; a played day ≥ POINTS_FLOOR).
- SHARE (pass B): the final-board picture KEPT, the junk rows drawn SOLID (hides the day's holes). Throwaways learn the piece order + the holes — accepted until public; on the BEFORE-PUBLIC list.
- GO LIVE: only at a 4 am turn, never mid-day (THE SWEEP + PERFECT WEEK then need all three; daily XP = 3 × 15 + 10). /admin's PROGRESS RESET clears THE DROP's records like the others.
- TWO PASSES: A (this) = the engine run + the server's replay + checkpoints + pauses + the score + points, the row OFF; B = the ticket, TODAY with three tickets, SHARE TODAY for three, the share picture, both looks, the one-time hint.
- PD-6 REVIEW (Ben, Nov 13 7:11 pm) → this pass's Group 0: SLAM as big as the column allows (column − ~6, ≈ 62 pt at 390 in Safari), centred across the column, kept at its FOOT for the thumb; a short MUSIC DUCK on every slam (~0.15 s) so the thud is heard without getting louder; a solo run must never be lost by a fast BACK TO THE CITY.
- ADD-ON (the city chat's cost check, Nov 13) — KEEP IT CHEAP AS IT GROWS (THE DROP A's last group; it overrides the pass text where they differ):
  - CHECKPOINTS: no more often than ~every 30 s of play + on a pause / the page hiding (visibilitychange → hidden, pagehide) / the phone locking — batched, never one request per move or per few seconds (replaces Group 2's "every few seconds"). A refresh resumes from the latest checkpoint as decided (one pause used). The summary states the per-run request count (target ≲ 30 for an 8-minute run).
  - THE MOVE RECORDINGS: once a day's board is final, prune them — keep only what the boards + the anti-cheat need (e.g. the top runs' logs for 7 days, everyone else's score row only); a scheduled server prune or the next day's first call does it, never a scan of every profile. The summary states a run's stored size.
  - THE RE-PLAY CHECK runs ONCE per finished run (and once when an abandoned run is closed at its last checkpoint) — NEVER per checkpoint (replaces Group 2's "validated by replaying up to it"); a checkpoint is only size- / order- / time-bounded on arrival.

## THE DROP — PASS B (Nov 13 2026)
- FIX (pass A broke a decision): HIDING THE PAGE (a call, a lock, an app switch) = an AUTOMATIC PLAYER PAUSE — server-timed, one of the 3, the board hidden on return (resume = one tap); with NO pauses left, the run keeps its clock (and may end — the slow-motion bound applies). Pass A's hide-without-pause is replaced. A REFRESH still resumes at the latest checkpoint and costs a pause; a ROOM start still pauses for free.
- THE DROP plays PRISM DROP's own songs — the DAY or NIGHT set by the phone's look (the daily is solo: the phone's own look decides), on the same heard-beat clock as a match.
- THE TICKET: THE DROP's own admission ticket (`ticket: 'drop'`) in PRISM's accent colour, clearly distinct from THE PASSWORD + COAST CLEAR's; its ADMITTED stamp + ink in the per-id tables.
- TODAY with THREE tickets (centred); SHARE TODAY composed for three (built for 1–6), still spoiler-free.
- THE DROP's share picture = SHARE YOUR RUN's board image with the junk rows drawn SOLID (hides the day's holes) + THE DROP · the time · the lines.
- THE SCHEDULED GO-LIVE (Ben, Nov 13 — he won't stay up for 4 am): /admin → THE DAILIES → THE DROP → "GO LIVE AT THE NEXT 4 AM" — any time; the server stores the start day (`liveFrom`), THE DROP turns on by itself at that 4 am turn (never mid-day), cancellable before then; no code edit / deploy needed. From then THE SWEEP + PERFECT WEEK need all three; daily XP 3 × 15 + 10.
- THE ORDER (Ben): THE DROP B → SKINS 1 → SKINS 2 → Ben taps GO LIVE → ONE FABLE REVIEW (THE DROP + the skins) → fixes → JAYWALK.
- ADD-ON (Ben, Nov 13 9:56 pm, his iPhone HOME-SCREEN APP): SLAM is still ~40 pt in the home-screen app — the spare-width column only applies when the board is HEIGHT-bound (Safari with toolbars), so a width-bound layout falls back to PD-1's 34 pt column even though ~60 pt of strip sits right of the board. Fix in js/games/prism/layout.js (PURE, unit-tested): in EVERY layout (Safari, home-screen app, any width), SLAM's diameter = the whole strip from the board's edge to the screen's safe edge minus ~8 pt (its chrome rim clear of both), centred across that strip, at the column's foot; never shrink the board for it; the rail tiles keep their width; LEFT mirrors it. Expected ≈ 52 pt at 390 in the home-screen app, Safari's 62 / 54 / 55 unchanged or bigger. Unit tests for both viewports at 390 / 402 / 430; shots in the home-screen-app viewport (390 × 844 with safe areas). THE DROP B's LAST group, before the final test run + push.
- ADD-ON (Ben, Nov 13 10:17 pm — THE GAME CARD's buttons look like "one is selected"): on the game card (js/screens/title-taps.js + core/room-logic.js#cardActions — PD-6's general meta `solo` list), one pink tube + two white ones reads as a pre-selected option to confirm. Keep the three full-width stacked buttons EXACTLY as they are (same size, labels + sub lines) but make them EQUAL: all three the same plain white neon tube (THE SHELL's secondary) — no pink on this card (if THE SHELL's test requires a main on every screen, say so and keep them equal anyway; never three pinks, never a new gradient style). Applies to any game with a solo list; a game without one keeps its single PLAY NOW. ALSO: the card's two PILLS ("SOLO · 2–8 PLAYERS" + "≈ 5 MIN") become ONE plain quiet text line ("SOLO · 2–8 PLAYERS · ABOUT 5 MIN") — no pills (Ben hates them). Shots at 390 / 402 / 430 in Safari with toolbars; e2e-playnow still passes. THE DROP B's LAST groups (with the SLAM add-on), before the final test run + push.
- ADD-ON (Ben, Nov 13 9:59 pm, his iPhone home-screen app) — A SOLO RUN COUNTS TIME WHILE THE APP IS HIDDEN: Ben started a SOLO SURVIVAL, left the app for ~2 min, came back → "SURVIVED 2:04 · 0 LINES" — the hidden time counted as survived; nothing rose while hidden (not THE DROP — Group 0 pauses THE DROP on hide). FIX: a SOLO run (PLAY NOW or a room of one, SCORE RUSH + SURVIVAL, both looks) PAUSES while the page is hidden (visibilitychange / pagehide): the engine, the rising rows, the song and the run clock all stop; on return the kit's 3-2-1, then play resumes exactly where it was. SURVIVAL's time = time actually PLAYED (engine time), never wall time — the result, the podium + the report all use it. The multiplayer AWAY rule (30 s → out) is unchanged. The server's solo check agrees (the reported time ≤ the played engine time it can verify; a hidden-time run never pays more than a played one). ALSO: the solo podium's YOUR LAST BOARD showed NO board in the night look after that run — show the final board in both looks (an empty board still draws its empty well), or explain why it can't. Pins: a SOLO SURVIVAL hidden 60 s → the time doesn't move while hidden, resumes after the 3-2-1, the result = played time; a SCORE RUSH hidden mid-song → the song + the clock resume together.
- ADD-ON (Ben, Nov 13 10:19 pm — SHARE TODAY looks broken; the faint vertical lines are preview-only): (1) DOUBLED NAME — COAST CLEAR's section shows the white title "COAST CLEAR" then the green result word "COAST CLEAR". Rule for every section: when the result word equals the daily's own name, show it ONCE, as the coloured result word in the title's slot (the stat line under it as usual); a lost run (the red word) unchanged; COAST CLEAR's words not renamed. (2) ALIGNMENT — every section's content group centred on the card's centre line, inside the same column / margins as THE PASSWORD + THE DROP; COAST CLEAR's beam never pokes out past the column's left edge (scale or clip it, the 2:12 stays big), its 3 lamps centred under it. COAST CLEAR's own standalone card unchanged unless it has the same doubled name. share-same still proves each daily's card pixel-identical inside SHARE TODAY (fixed in the shared draw code). Shots: SHARE TODAY with 1, 2, 3 dailies, night + day.
- ADD-ON (Ben, Nov 13 10:23 pm — the day DROP card preview looked broken): the share-card previews (THE DROP's own card + SHARE TODAY, day + night) draw a REAL finished run — an actual seeded DROP run replayed until it TOPS OUT (the board stacked to the top, the junk rows at the BOTTOM where they rise from, the time / lines that run's) — never hand-made sample data. The summary confirms the real card can never show junk above the player's pieces or a mostly empty board for a real run (and says how else a run can end + what its board looks like).
- QUESTION (Ben): can PLAY NOW / solo SURVIVAL practice ever use THE DROP's day seed? (answer in the summary — if it can, the fix goes first in the next pass)
- THE FABLE REVIEW's CHECKLIST (THE DROP + the skins — add to it as passes find things): solo runs pause while hidden (SCORE RUSH + SURVIVAL, PLAY NOW + a room of one, both looks — the time = time played); PRISM battle's refresh replay may land an attack twice when auto-target moves (prismq/{match}/{target}/{key} — THE DROP B's A/B).

## PRISM DROP — SKINS (the owner's decisions, Nov 14 2026)

### SKINS 1 — THE SKIN SYSTEM + WATERCOLOR + PAPER CUT-OUT + ROTATION + THE SKINS SETTING (Nov 14 2026)
- SKINS 1 (Ben, Nov 14): a skin = ONE definition in js/games/prism/skins.js (like holdem/skins.js): { id, name, look: 'day'|'night', unlock: null | { level }, blocks (sprites), ghost, clear fx, incoming rows, background/page, lettering, panel tokens (ink/sub/panel/line), sounds }. No skin-specific code paths in view.js; crayon + neon move behind it PIXEL-IDENTICAL.
- POOLS: DAY = crayon · watercolor · paper (this pass); NIGHT = neon (arcade pixel + galaxy in SKINS 2). A phone's pool = the skins it owns (unlock null = everyone); a pin narrows it to one.
- ROTATION: the look (AUTO / DAY / NIGHT) picks day vs night first. The HOST deals a skin counter k per match from the room's night memory (meta/used/prism, like pickPaper: key sk<n>), stored on the game (game.sk). Every phone draws pool[k % its pool size] — the same pool = the same skin; every skin before a repeat, never the same twice in a row (for one pool size); fixed for the match (a mid-match look change uses the same k on the other pool). Solo runs + THE DROP use the PLAYER's own counter (this phone's settings, +1 a run). Crayon's papers still rotate inside crayon only. Holidays only override crayon / neon.
- SETTINGS: ☰ → Settings → PRISM DROP → SKINS: a DAY row + a NIGHT row, each ROTATE (default) or one owned skin, as small live tiles (a 3-block sample in that skin, readable at real size — HOLD'EM's picker pattern). A look with only ONE owned skin hides its row. This phone only (settings.prismSkinDay / prismSkinNight).
- SKINS DON'T TOUCH: rules, controls, the engine, music, SLAM (stays the red push button), each piece's colour family, the share cards / tickets / SHARE TODAY (they stay crayon by day, neon by night). Opponents' mini boards draw in MY skin. The podium's YOUR LAST BOARD draws in the match's skin.
- WATERCOLOR (day): warm cold-press paper with real tooth + 2–3 faint pastel washes, the song's world as a very faint loose wash behind the well; blocks = 3–4 translucent layers on a wobbly soft-cornered square (never round blobs), a darker pigment rim, a soft white highlight top-left, 6 variants a colour; ghost = a faint pencil outline; incoming rows = a grey wash with a darker pigment edge; the clear = the row's paint goes thin + RUNS (1–2 drips a cell, ~0.4 s; Reduced effects = a quick fade); callouts in the day marker font filled like paint; warm paper cards, ink #2e3340-ish; sounds = a soft wet plip (lock), a brush swish + a tiny drip (clear), the slam thud stays.
- PAPER CUT-OUT (day): a kraft-board table with a big white sheet under the board (its baked soft shadow, rotated a hair), the world as 2–3 layered paper silhouettes at the edges; blocks = matte coloured paper squares (lifted toward white), slightly uneven cut edges, a tiny rotation jitter (±1.5°), fibre speckle, a thin white top edge, a soft drop shadow BAKED INTO THE SPRITE, 6 variants a colour; ghost = a dashed cut line; incoming rows = grey card stock; the frame = a dashed cut line; the clear = the strip PEELS (lifts from the left, curls at the right end, a growing shadow, flies off up-left in ~0.45 s, a faint clean gap for a beat; Reduced effects = a quick lift + fade); callouts on a white paper LABEL (sharp corners — never a pill), tilted ~3°, its own shadow; paper cards, ink #3a2a18-ish; sounds = a papery tap (lock), a short rip + a soft whoosh (clear).
- TIME BOX: if it runs long, CUT FIRST the two skins' world silhouettes (ship the plain backgrounds, note it in the log) — never the blocks, the clears or the rotation.
- QUALITY: 60 fps measured on the mid-range profile in both new skins (a 4-line clear included); the low tier drops the world silhouettes + the extra drip / peel particles first; only the shown skin's textures load; a ?skin=<id> forcer on the PRISM preview page.
- LOCAL TESTING RULE (Ben, Nov 14 — the repo stays PUBLIC, the cloud's full harbor is free): each pass runs locally only unit + the game's e2e + the harbor GROUPS it touches; the FULL harbor suite runs in the cloud on the tagged push, not locally. (If the repo ever goes private, this flips — the cloud then never runs harbor on a push.)
- THE ORDER (Ben): SKINS 1 → SKINS 2 (arcade pixel + galaxy, night) → Ben taps GO LIVE → ONE FABLE REVIEW (THE DROP + the skins) → fixes → JAYWALK.

### SKINS 2A — THE SHARE CARDS (NO PILLS, ONE RHYTHM) + WATERCOLOR REWORK + CRAYON TEXTURE + GROK's SOUNDS (Nov 14 2026)
- NO PILLS, EVER (Ben, Nov 14 — his standing rule, overrides any earlier "keep the foot"): no rounded-capsule shapes anywhere — labels, chips, badges, frames, footers. The share cards' NEONSPEAKEASY.COM capsule → plain neon lettering + one straight line.
- SHARE CARDS — ONE RHYTHM: every section = (1) the name, or the win word when it equals the name (name-once stays) · (2) ONE big result, the same size in every section · (3) ONE stat line, the same size · (4) ONE art strip of the same height. Equal spacing, centred inside one column. THE DROP's junk rows draw SOLID; COAST CLEAR's beam wedge is removed (the lamps stay).
- WATERCOLOR REWORK (Ben via the city chat, Nov 14): it read too close to crayon at 390. Watercolor = NO dark outline; transparent washes (lighter middle, the paper through); pigment POOLING darker at the edge; occasional bloom / cauliflower edges; a touch of bleed where colours touch; uneven, blotchy wash; the drips KEPT; the ghost + HOLD / NEXT in the same wash.
- CRAYON (Ben, Nov 14 7:58 am): a LIGHT texture tweak only — more hatching strokes, waxy grain, paper tooth in the gaps, a slightly heavier pressed edge; the same colours, papers, outlines, clears; its own commit (revertable) with BEFORE / AFTER shots.
- THE TEST: crayon, watercolor and paper side by side at 390 / 402 / 430, day board, unzoomed — "could you tell which is which at a glance?"
- SOUNDS: sourced sounds (Grok, CC0 / CC BY) replace the code-made ones where they exist; code-made stays the fallback.
- LOCAL TESTING RULE stands (repo public: no full local harbor; the cloud runs it).
- ADD-ON TO SKINS 2A — GROUP 4 (Ben, Nov 14 ~9 am — Grok's sounds are in: Downloads\grok\PrismSkins\ = 8 picks + 6 "-b" backups + CREDITS.md + SHA256SUMS.txt, WAV 44.1 k mono, trimmed, ~−22 LUFS): use the PICKS (watercolor-lock / -clear, paper-lock / -clear now; pixel-* + galaxy-* stay for SKINS 2B); the -b backups only if a pick fails. LICENCES: the sourced ones are CC0; the rest are GROK-GENERATED — fine to use (Ben checked Grok's terms), credited as "generated (Grok)". (1) The LOCK sounds get a small random pitch variation (±3 %) each play. (2) Balance by EAR in-game — paper-clear may be quieter than the other clears: a small gain in code so each skin's clear sits level with the others (and under the song). Copies only — never move or edit the originals. CREDITS lines from Grok's CREDITS.md.

### SKINS 2B — THE SHARE CARD's ONE RULE + ARCADE PIXEL + GALAXY + THE NIGHT ROTATION + GROK's NIGHT SOUNDS (Nov 14 2026)
- SHARE TODAY — ONE RULE (Ben, Nov 14 11:07 am, approved from a mockup): every section = (1) the daily's NAME, the same size + the same white neon for all (no win word, no WELCOME IN, no name-swap; the win shows in the art; a lost run = a small red word in the stat line, e.g. CAUGHT) · (2) ONE big TIME, the same size for all (2:54 / 2:12 / 2:38.9), a bit smaller than THE DROP's was · (3) ONE stat line (5 GUESSES / 1 SPOTTED · +30 s / 101 LINES) · (4) the art strip, a little taller: THE PASSWORD's tiles WITHOUT THE DOORS (bigger tiles), COAST CLEAR's 3 lamps, THE DROP's board crop 8 rows (was 6). The NEONSPEAKEASY.COM foot stays as big as now (the straight line, no pill).
- NIGHT POOL = neon · ARCADE PIXEL · GALAXY (rotation as SKINS 1: pool[k % n]); the settings' NIGHT row appears (ROTATE · NEON · ARCADE PIXEL · GALAXY tiles).
- ARCADE PIXEL lettering = "Press Start 2P" (free, SIL OFL — licence file + CREDITS line).
- GALAXY must read instantly (colour first) and must NOT read as neon (neon = glowing outline tubes with dark centres; galaxy = FILLED glowing clouds).
- THE TEST: neon / pixel / galaxy side by side at 390 / 402 / 430, a night board, unzoomed — "which is which at a glance?"
- No pills in anything new.
- ALSO (the pass text): THE PASSWORD's tiles bigger in the strip (it read small); the watercolor DAY SKIN settings tile shows the bleed (its three washes touching + bleeding, like the board).
- ARCADE PIXEL (night): blocks = an 8 × 8 chunky pixel grid (crisp, image-smoothing OFF, snapped to device pixels) — the piece's colour, a bright top + left edge, a dark bottom + right edge, 2–3 white glint pixels top-left, a rare darker pixel inside; 4 variants a colour; NO bloom on the blocks. Background: a deep blue-black radial, sparse pixel stars (a few twinkling), faint scanlines; the frame a crisp cyan pixel border. Ghost = a dotted pixel outline; incoming rows = grey pixel blocks with a red pixel edge (the same rules). The clear = a white flash bar across the row, then a burst of square pixels in the pieces' colours + a big "LINE!" (or the clear's name) in Press Start 2P; Reduced effects = the flash only. Panels dark with a pixel border; ink ≥ 4.5:1.
- GALAXY (night): blocks COLOUR FIRST — filled mostly with the piece's own colour as a bright nebula swirl (2–3 soft cloud layers + a touch of a neighbouring hue), a STRONG glowing rim in the colour, a softer bright core, 3–5 tiny star points (decoration only); 6 variants a colour; the light layer adds a gentle bloom on the rims. Background: deep space, a faint nebula + a slow-drifting star field, DIMMED under the well; the frame a thin cool-white glow line. Ghost = a faint starlight outline; incoming rows = dark asteroid rock with a faint red rim. The clear = the row bursts into stardust + a brief soft supernova flash; Reduced effects = a quick fade. Lettering: the night font with a soft starlight glow.
- GROK's NIGHT SOUNDS: Downloads\grok\PrismSkins\ pixel-lock / pixel-clear / galaxy-lock / galaxy-clear (COPIES; the -b backups only if a pick fails). Sourced = CC0; galaxy-* are GROK-GENERATED (Ben checked Grok's terms) — credited "generated (Grok)". ≤ 30 KB each, loaded only when the skin shows; the LOCK sounds ±3 % random pitch; balanced on the game's sound bus, under the song.
- QUALITY: 60 fps on the mid-range profile in both new skins (a 4-line clear included); the low tier drops the star field drift / the stardust count / the scanlines FIRST, the board's sharpness LAST; only the shown skin's assets load.
- LOCAL TESTING RULE stands (no full local harbor). Known noise, not chased: PRISM full's REFRESH one-attack check, the city timing checks (cameras, radio, rebuild, stations, the toast, LOAD WEATHER, SIGHTINGS).
- ADD-ON TO SKINS 2B — GROUP 0 (Ben, Nov 14 11:16 am — the names can't be white no matter what): in SHARE TODAY (+ each daily's own card where shared), the NAME line carries the result — THE PASSWORD / COAST CLEAR in a clean GREEN neon when made, RED when failed (a modest glow — the name stays its small size; never WELCOME IN's blazing green). The big time stays white, the stat line stays grey. THE DROP's name stays WHITE (no win / lose). A failed run: the red name says it — NO extra red word in the stat line (drop the CAUGHT word). Shots: SHARE TODAY with all made, one failed, both failed — night + day (day: the same green / red in the day palette, readable). (It replaces the first bullet's "the same white neon for all" + "a small red word in the stat line".)
- ADD-ON TO SKINS 2B (Ben, Nov 14 11:25 am — THE PASSWORD's cards look off): (1) THE PASSWORD's OWN share card (night + day): each room = ONE centred column — the small door icon + its label (THE FRONT DOOR / THE BACK ROOM) stacked and CENTRED over ITS OWN grid; both columns top-aligned, the pair centred on the card, an even gap between them. Labels never hang off to one side or overlap the other column. The failed room's door + label stay red as now. (2) TALL GRIDS (e.g. the Back Room failed after 6 guesses while the Front Door took 2): on its own card the two columns stay top-aligned (the short one doesn't float mid-height). In SHARE TODAY, the PASSWORD strip keeps tiles READABLE — tiles shrink only to a floor (≈ 22 px on the 1080 card), and when a grid needs more height than the strip the strip grows for that card (readability beats equal strip heights); never a squashed sliver. Shots: THE PASSWORD's own card + SHARE TODAY with — both rooms in 2–3 guesses, the Back Room failed after 6, the Front Door failed — night + day, at real size. Re-run share-same.
- ADD-ON (Ben, Nov 14 — LIVE BUG): on the DAILY screen → SCORES, tapping ZACK's slim card opened the PRISM DROP game card — the tap went THROUGH the DAILY screen to the city behind it (a billboard). Fix as its own group, before the final test run + push: while the DAILY screen (any tab, any overlay of it) is open, NO pointer / touch / click ever reaches the city — the overlay captures every event over its whole area (incl. the slim cards, their effect surface / canvas, the gaps between rows, the panel padding), and the city's tap / billboard handlers ignore taps while a screen sits on top (check the shared "a screen is open" state, not just the target element). Find the exact leak and fix it at the shared layer, so every screen over the city (DAILY, SCORES, results, profile sheets) is covered — not just this one. A tap on a slim card on SCORES does nothing for now (no navigation), unless it already opens that player's profile — then keep that. Test: e2e-daily taps every SCORES card (incl. the edges + the gaps between them) over a city billboard and asserts no city / game card opens; repeat for the results list.

## FABLE REVIEW 2 — PRISM DROP: THE DROP + THE SKINS + THE SHARE CARDS (Nov 14 2026 — read-only)
- FABLE REVIEW 2 started (Nov 14) — read-only; Ben taps GO LIVE AT THE NEXT 4 AM after this review (after the fix pass if the review finds a must-fix in THE DROP itself).
- THE RESULT (docs/games/review-prism-2.md): **THE DROP — SAFE TO GO LIVE: NO, not yet** — the scoring + the cheat checks hold, but an honest run can be lost three ways around PAUSE and the page hiding (M1 a PAUSE tapped while a checkpoint uploads · M2 a hide in the same moment, or a shorter log chunk overwriting a longer one · M3 the hide's pause call lost). The fix pass's GROUP A (~1.5 h) first, then GO LIVE. Also found, outside THE DROP: SKINS 2B's tap-guard made the city's edges dead on desktop / iPad / a sideways phone (C1 — the city chat, live now).

## PFIX-3 — PRISM DROP: FABLE REVIEW 2's FIXES (Nov 14 2026)
- PFIX-3 (Ben, Nov 14 3 pm): fixes FABLE REVIEW 2 — Group A makes THE DROP safe; Ben taps GO LIVE AT THE NEXT 4 AM after this pass.
- Ben's calls: THE DROP's OWN share card joins the one rule (S9); THE PASSWORD's grids BOTTOM-aligned in SHARE TODAY like the approved mockup (N6; its own card keeps top-aligned columns under the labels); the pitched skin sounds KEYED to the song (S13); the share card BUILT BEFORE THE TAP (S11).
- C1 (the city's dead edges, from SKINS 2B) is fixed HERE, not by the city chat; C2 + C3 stay the city chat's.
- ADD-ON (the games chat, Nov 14 4:14 pm — built in PFIX-3): the YOUR CARD sheet (the share fallback) shows NO message over the card; a test / fake daily can NEVER reach a real card or the live site (the test switch is honoured only off Vercel).
- Ben (Nov 14 eve, mid-pass): in SHARE TODAY with all three, THE DROP's board box must be DECENT SIZED — the three COAST CLEAR lamps may shrink a little to give it the room. Built: the art strip's height is each daily's own (THE DROP 228 · COAST CLEAR 112 · THE PASSWORD the rhythm's 145).

## DFIX5 — COAST CLEAR's DIG FEEL + EVERYONE ON SCORES + THE TAP-THROUGH + THE SPOT ICONS (Nov 14 2026)
- Nov 14 — COAST CLEAR's dig lag (Ben: "noticeable lag on every tap"): an owner-only dig-time readout, a leaner server answer, an instant SONAR PING on touch with the number surfacing when it lands. Press-and-hold for buoys KEPT (Ben); digging on touch-down only if it still lags after this.
- Nov 14 — SCORES = EVERYONE by default (Ben: "show everyone playing the dailies, friends or not"): each daily's panel shows everyone's counting results (today's top 10 + YOU + SHOW ALL; ALL TIME the same); friends get a gold FRIEND mark on their card (hidden when the FRIENDS box is checked); a ☐ FRIENDS checkbox narrows every list to YOUR TABLE (unchecked on every visit). The ticket line = the everyone place ("4TH OF 12 TODAY"). Same-day throwaway profiles never appear. The TODAY'S SCORES / ALL TIME switch stays as it is. ALL TIME keeps its 10-days-played ranking + the 'span' average.
- Nov 14 — No tap on a screen over the city ever reaches the city (Ben's live bug: tapping a SCORES card opened PRISM DROP's billboard card).
- Nov 14 — COAST CLEAR's result = the time + one small drawn SEARCHLIGHT icon per spot (0–2); CAUGHT unchanged.
- BEFORE PUBLIC: the everyone lists are a cheater target (throwaways can learn the day) — harden or limit them before going public.
- Nov 14 (Ben, after DFIX5) — SHARE TODAY's COAST CLEAR section stays as it is: its three lamps (one lit per spot) already show the spots — no lamps beside the big time.

## JAYWALK (the owner, Nov 12–16 — DECIDED)
- JAYWALK (id jaywalk): a hop-through-lanes game on three.js 0.160 (the import map). Tap = hop forward, swipe = sideways, swipe down = back. 9 columns. Lanes: grass (+ obstacles) · road (cars) · water (long logs, 2–4 cells — the water kills; logs shorter + faster with distance; a log carrying you off the screen edge = a hit) · rail (trains, the signal lights first) · THE FLIGHT PATH (rare, from ~lane 150: THE BLACKBIRD — the tell = the radio crackle + runway lights racing to the crossing, ≥ 1.5 s to hop clear, then a split-second pass) · THE UFO (rare, from ~lane 100, never in the Blackbird's stretch: a slow diagonal drift, its beam circle on the ground = the warning; stepping in = abducted). No coins / pickups — just distance. THE ONE-UP (an extra life) is built behind ONE switch, default OFF: if ever on, multiplayer only, rare, from the seed, never above 3 lives.
- COURSES: random everywhere (a new seed every solo run + every match; the same course for everyone in a match); the same difficulty curve on every course; the opening is always calm. FIXED LANDMARKS every 50 lanes in this order — 50 THE DOCKS · 100 THE FISH MARKET · 150 THE RAIL YARD · 200 THE BRIDGE · 250 DOWNTOWN · 300 THE CANAL · 350 THE LIGHTHOUSE · 400 THE AIRFIELD → then the loop again, harder (their looks come in H5; the lanes inside stay random).
- THE WALL behind you (night: THE BLACKOUT, day: a FOG BANK) at a steady pace; its speed-up + THE END are a per-mode rules setting: SOLO ENDLESS = 1 life, no speed-up, no end · MATCH = 3 lives (host option 1), speeds up from ~4 min, THE MOTHERSHIP at ~6 min · DAILY (built later — DAILY A/B) = speeds up from ~3 min, THE MOTHERSHIP at ~5 min. THE MOTHERSHIP takes everyone still standing at its fixed tick (it plays as a win: "TAKEN AT LANE 212"); never in solo endless. Ranking = lanes reached, the earlier tick wins a tie.
- MULTIPLAYER (H4): one run each on the same seed; the others are see-through ghosts; no player collisions; a hit = respawn on the nearest safe lane where you died + ~2 s blink; out of lives = out (spectate). Farthest wins.
- THE CARD MOMENTS (the replay detects them; the flags ship in H6): jaywalk-boom = a Blackbird crossing on a flight-path lane the player was STANDING ON when its tell began, and the player hopped clear and was not hit · jaywalk-ufo = the UFO beam swept the player's cell (or the cell beside it) and that UFO never abducted them (the mothership never counts) · jaywalk-airfield = reach lane 400 in ONE SOLO run.
- LIVE PREVIEWS: the owner tests on his phone on CELLULAR — every JAYWALK pass ships its preview on the LIVE site at https://neonspeakeasy.com/jaywalk-lab.html (owner-gated, no room, no database writes, noindex); real matches from H4 through THE OWNER'S LIVE TEST. Never a 192.168 / tests/ link in a JAYWALK summary.
- PASSES: H1 engine + graybox · H2 night look + the kid + the hop feel + the sound audition · H3 solo endless · H4 multiplayer · H5 day look + landmarks · H6 the Blackbird / UFO / mothership moments + feat flags + the mix + credits · the review · the fix pass (flips playable) · DAILY A · DAILY B. Art style (chunky premium voxel vs smooth stylized) is decided before H2 — the engine never cares.
- H2's DECISIONS (the owner, Nov 16):
  - ART STYLE = SMOOTH STYLIZED 3D (rounded, glossy, toy-like — the target: Downloads\grok\jaywalk\concept\jaywalk-night-smooth.png; the layout spec in docs/jaywalk.md wins over the render's layout). The game underneath is unchanged; only the view.
  - MODELS = Kenney (CC0 — credit "3D models: Kenney — kenney.nl (CC0)"): 4 cars (sedan, hatchback, taxi, van), the commuter train (front + carriage), props (bush planter, street lamp, cone, jersey barrier, dumpster, box). Kenney's two trees are NOT used — the round puffy trees are built in code to match the concept. The kid, the logs, the ground, the water, the rails + the runway are built in code. Car lights are painted on the Kenney texture → we add our own emissive light quads + ground light pools.
  - THE WIDER VIEW: 11 columns visible = the 9 playable + 1 dimmer edge column each side (cars / logs / trains are seen coming before they enter play; the "carried off the edge" rule becomes visible). View only — the rules stay 9 columns. One camera setting, with a WIDTH 9 · 11 switch on the lab page for the owner to judge by feel; default 11.
  - ANTI-CHEAT (planned): H3 — the server notes a solo run's start + a speed check before a best counts; H4 — every hop-log chunk carries a rules-enforced server timestamp + the replay refuses a log that runs ahead of the real clock (THE DROP's slow-motion check both ways).
  - THE BOOT: JAYWALK's meta stays OUT of the boot (as H1) until the city's CHROMEBOOK pass trims the budget; JAYWALK's go-live waits for that pass's log.
  - The city's UFO + Blackbird are 2D sprites, not 3D models — JAYWALK's flying hazards are decided before H6.

## JAYWALK (the owner, Nov 16 — DECIDED, after H2 on his phone)
- The owner played H2 on his iPhone: "the game feels good", but it needs to be ZOOMED IN. The reference is Crossy Road's camera (a genre convention — the framing only; never its chicken, its blocky daytime look or its name): a much closer camera, a view that FOLLOWS the player sideways, and a slight TURN so the lanes run on a gentle diagonal.
- THE CAMERA: ~8 columns visible across the screen by default (ZOOM 7 · 8 · 9 on the lab to judge; the WIDTH 9 · 11 switch is retired). The 9 playable columns stay; the camera slides sideways with the kid (smooth, clamped at the play edges so cars + logs still show up before they reach him). THE SLIGHT TURN (yaw) with an ANGLE: STRAIGHT · TURNED switch on the lab; default TURNED.
- THE BLACKOUT stays (the owner's brother prefers it to an eagle: you see it coming) — the camera always keeps ~3–4 lanes visible BEHIND the kid so the darkness is seen climbing before it bites.
- Look fixes from the owner's review of H2: the water must read as water; the kid must always stand out; a real box truck; no junk-looking props.
- THE LOGS + THE WATER (the owner, Nov 16 10:56): the logs must look like LOGS (a wobbling trunk, bark with grooves, light cut ends with tree rings, a branch stub on longer ones, moss on some; at night the amber is only a thin underglow + a soft light on the water) and the water like WATER (teal-blue, ripples, a foamy shoreline, stretched neon reflections, sparkles) — all built in code, no sourced model / texture.
- CAR LIGHTS (the owner, Nov 16 10:55): BOTH headlights cast a beam + BOTH tail lights a red glow, at the lamps' real places on each model (the 4 Kenney cars, the box truck, the train's front); shorter + softer — a glow on the road (gone within ~1–1.5 cells ahead, ~0.5–1 behind), never a long spotlight; instanced, no real lights.
- THE JAYWALK LAB IS OPEN (the owner, Nov 16 11:22): his brother tests it on his own phone from a shared link → the owner gate is removed from jaywalk-lab.html (no whoami — ZERO server calls); it stays noindex nofollow, unlisted (linked from nowhere), no room, no database writes; everything on it stays. (This replaces "owner-gated" in the LIVE PREVIEWS line above.)

## JAYWALK (the owner, Nov 16 — DECIDED, after H2B on his phone)
- THE CAMERA defaults: ZOOM 8 + STRAIGHT (the owner's pick so far; he is still testing with his nephew — the lab keeps ZOOM 7 · 8 · 9 + ANGLE so a later pass flips it in one line).
- LOGS: all the SAME THICKNESS, each its OWN LENGTH (1–4 cells, from the seed), UNEVEN GAPS; long logs more common early, short ones later (the difficulty curve). No moss, no branch stubs, no dots — nothing on a log that could read as a pickup (JAYWALK has none).
- WATER: a clearly brighter, saturated night blue that stands out from the dark grass + roads at a glance — water you would never step into.
- TAIL LIGHTS: both tail lights glow; the neon light trail comes from BOTH tail lights as two thin, short, fast-fading streaks (cars, the truck, the train) — never one long lopsided beam.
- THE END SCREEN names how you went out, in big neon words (e.g. FLATTENED BY A TAXI · SWEPT AWAY · HIT BY THE 6:15 · THE LIGHTS WENT OUT — one line per cause + vehicle).
- THE COURSE IS PICKED AFTER GO: seed = hash(room code + matchId + the server's GO timestamp) — no one can shop for an easy course. Every hop-log chunk carries a rules-enforced server timestamp; the replay refuses a log that runs AHEAD of the real clock or far behind it (THE DROP's slow-motion check both ways). (Moved here from H4 — solo bests need it.)
- OPTIONAL, not now: a ghost of your own best run.
- The lab (https://neonspeakeasy.com/jaywalk-lab.html) stays OPEN for the owner's family to test — it never reports a score.

## JAYWALK (the owner, Nov 16 — DECIDED, after H3 on his phone)
- ONE LIFE EVERYWHERE (solo, match, daily): one hit = out. DROPPED: the lives host option, respawn + blink, THE ONE-UP switch, the lives HUD. A match ends when the last player is out, or THE MOTHERSHIP at ~6 min takes whoever is left (rare — a reward). Out = SPECTATE (the camera follows the leader's ghost, everyone's live lane count, Call the Winner). Farthest wins; ties → the earlier tick.
- The owner's H3 review: PLAY AGAIN replaces "HOP AGAIN" everywhere (the game + the lab). End-screen buttons in the site's own non-pill style (the owner hates pills). The TAXI stays yellow with its roof light (the cause line "… BY A TAXI" must be true); the other cars keep their neon tints. THE WATER = calm, real-looking night water (no electric zigzags). LOG ENDS = plain pale wood with subtle rings (no shell-like look). THE FLATTENED KID = a funny cartoon flat kid (squashed flat, his cap on top) — never a smear.
- THE ICON = THE SIGNAL (the owner's pick from Grok's three): a pedestrian crossing-light box, upright, CYAN outline, with the walking figure lit HOT PINK inside (lit when it shouldn't be — the jaywalking joke). Reference: Downloads\grok\jaywalk\icon\icon-2-signal.png (+ the set: reference-icons.png). Built in the game's own tube icon system so its tube thickness + glow match PRISM DROP / OVERCLOCK / HOLD'EM. Upright + cyan keeps it apart from HOLD'EM's tilted gold card.
- THE SHARE IMAGE = the player's real run: the game frame frozen at the moment they went out + the lanes in big neon numerals + the cause line + the icon + the site name. Every share is different.
- THE POSTER (for THE TRI-VISION billboard's JAYWALK COMING SOON face — the city chat swaps it in): rendered from the game itself, never Grok.
- THE DROPPED SIGNAL (a phone in a moving van): a lost connection of up to ~60 s must NEVER cost an honest run; slow-motion play must still be caught.

## JAYWALK (the owner, Nov 16 — after his first live match)
- The owner played a live match: SPECTATING "looks great"; but the GHOSTS walk through cars and water, and the first seconds of the match felt laggy.
- Cause (docs/jaywalk.md): ghosts are drawn GHOST_DELAY (75 ticks = 1.25 s) behind the clock while the world is drawn NOW — a friend safe on a log 1.25 s ago is drawn in the water today.
- THE RULE FROM NOW ON: a ghost is ALWAYS drawn consistent with the world on screen — never inside a car, never in the water while alive.

## JAYWALK (the owner, Nov 16 — DECIDED, H5A)
- THE CAR LIGHT TRAILS go (they read as jet exhaust from above — afterburners are THE BLACKBIRD's alone, H6). Keep: two lit tail lights on the body, the soft red glow on the road behind, the soft headlight glow in front.
- THE SHARE = THE PICTURE ONLY: SHARE sends only the link (navigator.share({ url })); its preview picture = the run's card; tapping it opens the site. No text. The card shows the cause ONCE; the game frame bigger + brighter.
- THE KID = Kenney's "Mini Skate" skate boy (CC0, 722 triangles, rigged, 36 animations incl. idle / walk / jump / sprint) — Downloads\grok\jaywalk\models\kid\ (kid.glb, its shirt split to the material "top"). A T-shirt + a FORWARD cap built into the head (accepted). The CAP + the SHIRT are tinted in the player's colour (from above you mostly see the cap). Replaces the code-built kid everywhere.
- THE AREAS — a new area every 50 lanes, fixed order: 50 THE DOCKS · 100 THE FISH MARKET · 150 THE RAIL YARD · 200 THE BRIDGE · 250 DOWNTOWN · 300 THE CANAL · 350 THE LIGHTHOUSE · 400 THE AIRFIELD → then the loop again, harder. A WHOLE STRETCH looks like the place; each LEANS its lane mix (the rail yard = more trains, the canal = more water, downtown = heavier traffic, the airfield = more flight paths …) with the difficulty curve still climbing underneath; an ARRIVAL GATEWAY (a neon arch / sign with the area's name + the landmark sound). H5A = the night look; H5B = the day look for everything.
- THE SOUNDS (the owner picked ALL A): train-bell (loops while the rail signals flash) + train-pass, car-pass (real near misses only, ≤ 2 at once, panned), horn (≤ 1 per 3 s), lights-die (THE BLACKOUT taking a lane near you), landmark (entering an area). "respawn" is unused (one life). No traffic ambience bed.
- MODELS IN THIS PASS: the kid (Kenney CC0), lighthouse.glb (MaverickFX, CC0) + fishing-boat.glb (Kenney CC0) from Downloads\grok\jaywalk\models\landmarks\. A dock crane + an airfield control tower / hangar are built in code. (The flyers in models\flyers\ wait for H6.)

## JAYWALK (the owner, Nov 16 — DECIDED, H5B)
- SOUNDS (the owner, playing H5A): the HORN at HALF its level (still ≤ 1 per 3 s) · the CAR-PASS near-miss "whoosh" REMOVED completely ("it's terrible") · the train sounds FADE OUT (never a hard cut) · a better TRAIN BELL + a TRAIN HORN blast come from Grok (Downloads\grok\jaywalk\sfx2\).
- THE HEADER: "JAYWALK · SOLO" / "JAYWALK · MATCH" bigger + bolder (a real header, not a faint label).
- THE END-SCREEN BUTTONS become ONE SHARED STANDARD for every game (the owner's pick "A — the hero bar": a big solid PLAY AGAIN / REMATCH bar in the game's accent + quiet SHARE · CITY links) — built by the CITY CHAT in the console's frame AFTER JAYWALK finishes; JAYWALK does not build its own.
- THE BILLBOARD: the owner picked a real-game OPEN NOW poster (Downloads\NEON\jaywalk-billboard-open-now.png) — the city chat installs it; JAYWALK's poster mode stays as a tool, no new poster this pass.
- THE LANDMARKS must be SEEN: at ZOOM 8 the edge-column hero pieces are usually off-screen → each area's landmark silhouette lives in the SKYLINE BAND while you're in it + one guaranteed landmark moment beside its arrival gate.
- THE DAY LOOK: every JAYWALK screen has DAY + NIGHT (the site's rule); night = neon; day = a sunny harbor. THE BLACKOUT by night = A FOG BANK by day. Same rules in both.
- THE ADD-ONS (THE ADD-ON INBOX, Nov 16 9:10 pm + 9:15 pm — the owner, after a 4-player match with family):
  BLUE ON THE GROUND = WATER, NOTHING ELSE (players hesitated to hop onto things that looked like water): the friend line NEON PINK and a line you CROSS (a tape between two posts, a little above the ground); THE WATER = video-game water by night too (a clear saturated blue, ripple caps + specks drifting with the current, a bold foam line at both banks, a soft shadow under each log) — readability beats realism; nothing else on the ground blue / cyan / teal.
  THE RAIL SIGNALS FLASH ONLY BEFORE THE TRAIN: flashing red = a train is COMING; dark once its nose is in the lane, through the pass + after it; the bell the same. View + sound only.
- NOT DECIDED (OPEN FOR BEN — H5B): a MATCH on the HOST's look, locked. The site's GAME LOOK has been per phone with no lock since SHELL 2.0 B2; H5B built JAYWALK on that rule (each phone its own look, a match too).
- THE ADD-ON (THE ADD-ON INBOX, Nov 16 9:20 pm — the owner: "your fix to the ghost problem is perfect"): THE GHOSTS STOP BLOCKING YOU — keep the ghosts; near you = faint (≈ 15 %, no tag), your own kid always on top; the names lined up once through the 3 · 2 · 1; stacked tags merge (the leader + "+N"). View only.
- THE ADD-ON (THE ADD-ON INBOX, Nov 16 9:45 pm — the owner: "make sure it's done"): THE TAIL LIGHTS (night) — the red glow has a visible SOURCE (two bright red lamps on the body) and is ONE soft merged pool pinned under the rear, inside its lane; never two streaks set behind the car, never a gap. The headlights stay as they are. Day: no glow.

## JAYWALK (the owner, Nov 16 — DECIDED, H5C)
- THE QUALITY BAR (the owner, playing H5B: "I don't want any weak points"): extremely premium, top tier; nothing flat, cheap, clip-art or placeholder-looking; everything readable on an iPhone held upright at real size (390 × 844), by DAY and by NIGHT; 60 fps measured. Every change a VIEW.
- THE MATCH LOOK: each phone plays a match in its OWN GAME LOOK (the site's per-phone setting; same course, clock, rules). Accepted by the owner. A site-wide host lock = a possible city-chat item later; JAYWALK builds none.
- THE DAY LANDMARKS = 8 PAINTED DAY SKYLINES (Grok — the same picture as skyline-day with that area's landmark painted in; horizon row 444 / 720 in all; the middle top clear), CROSS-FADED at each area's gate. The drawn day landmarks (skymarks.js by day) are RETIRED; the NIGHT neon-outline landmarks stay as they are.
- A REAL FAR EDGE: the course ends at a SEA WALL against the skyline's sea; nothing half-see-through ever floats over the backdrop.
- THE FOG BANK = rolling, layered, moving fog (never a flat slab).
- BLUE ON THE GROUND = WATER (H5B's rule) holds for props too where they read as ground-level colour (the drums → warm colours).
- THE LINES: YOUR BEST = a GOLD TAPE between two posts (the same form as the friend's PINK tape); a line's words are ALWAYS readable (never hidden under a log / car).
- THE GATE'S NAME stands ON THE GATE'S ARCH, above the kid — never covered by him.
- THE TRAIN SOUNDS = set B (Downloads\grok\jaywalk\sfx3\: the North American crossing bell — Brylon Terry, SoundBible, CC BY 3.0 · the commuter horn — AMBIOSIS, Freesound 316689, CC BY 4.0). THE AREA ARRIVAL = "achievement-sparkle" by SkySpeira (Freesound, CC0; Downloads\grok\jaywalk\sfx4\).
- EVERY PASS from now on ends with A FRESH-EYES REVIEW (a reviewer with a fresh context looks at the full shot set against THE QUALITY BAR; its report kept verbatim in the pass log) before its final run.

## JAYWALK (the owner, Nov 16–17 — DECIDED, H6A)
- THE BLACKBIRD: the tell stays (the runway lights racing + the chevrons + a radio crackle); in its LAST 0.5 s a glint + an afterburner flare at the screen edge it comes from; the pass = the real SR-71 model low across the band with blue-white afterburners, a shockwave ring, a white flash on the band, a tiny screen shake; jet scream + sonic boom. A hit = the SHOCKWAVE blasts the kid tumbling away ("BUZZED BY THE BLACKBIRD").
- THE UFO ABDUCTION (the owner: "it's got to look more impressive"): freeze mid-step → the circle flares → a bright beam slams down → the kid floats up spinning + shrinking into the saucer → its lights pulse → it zips off → the beam snaps out (~2 s) → ABDUCTED. By day a chrome saucer in the sun, its beam still clearly visible.
- THE MOTHERSHIP = A FINISH LINE, NOT A DEATH: solo stays endless (no mothership, ever). In a match (6:00) and the daily (5:00, built later): a 10-s WARNING (the timer red + pulsing, a giant shadow sliding over the road, a deep hum building), then the colossal ship fills the top of the screen and ONE huge white-gold beam lifts EVERY kid still in, each glowing in their colour. The end screen = gold "YOU MADE IT TO THE MOTHERSHIP" + the lanes + a crown moment; the farthest still wins the match. Never "TAKEN" in anything a player reads (the internal cause key may stay 'taken').
- FOUR CARDS (achievements, game 'jaywalk'): SONIC BOOM (jaywalk-boom) · CLOSE ENCOUNTER (jaywalk-ufo) · RIGHT OF WAY (jaywalk-airfield — lane 400 in ONE counted run, SOLO OR MATCH — no longer solo-only) · BEAM ME UP (jaywalk-mothership — NEW: still in when THE MOTHERSHIP arrives, in a counted match / daily). Art: Downloads\grok\jaywalk\cards\ (sonic-boom.png, close-encounter.png, right-of-way.png, mothership.png — Grok may re-deliver the last two; H6B re-copies them).
- YOUR BEST = your FARTHEST COUNTED RUN ANYWHERE, solo or match (the owner: his 212-lane match counted for XP but not for his best). The daily keeps its own day board. Unproven runs never count. A one-time catch-up credits past counted match runs.
- THE SOUNDS for these moments = the city's existing, already-credited set (audio/city: jet-scream, sonic-boom, radio-static_*, ufo-hum*, ufo-beam-on / -idle / -off, ufo-lift, ufo-depart); THE MOTHERSHIP = the UFO hum pitched down + a low rumble.
- NEXT: H6B (Opus) — the painted night skylines (Grok), the gate sign only on the approach, compact match chips, NEW BEST = its B take, Downtown's shops, the sound mix, the credits screen.

## JAYWALK (the owner, Nov 17 — DECIDED, H6B)
- THE NIGHT LANDMARKS = 8 PAINTED NIGHT SKYLINES (Grok — skyline-night with each area's landmark painted in, lit; pixel-identical outside the landmark), cross-faded at the gates like the day set. The drawn night landmarks (skymarks.js) are RETIRED.
- THE GATE SIGN shows ONLY ON THE APPROACH — fully gone by the time the kid is 3 lanes from the gate; it never covers a lane he's about to cross.
- THE UFO = a SOLID chrome saucer (never see-through), smaller + higher so it never hides a hazard, bright rim lights, a strong beam; the kid goes INTO its hatch. Traffic never drives through a beam unnoticed.
- THE BLACKBIRD a little bigger with BLAZING afterburners. ONE Mothership countdown on screen (the big red one).
- NEW BEST = its B take ("Fantasy Achievement Unlock Magical Stinger" — TommasoMotteran, Freesound 859080, CC BY 4.0); the sparkle stays THE AREA ARRIVAL only.
- The owner's 212 is NOT restored (the server never kept match lanes) — the owner lets it go; no admin tool.
- BEAM ME UP = EPIC (accepted).
- The lab gets ?lane=N (a look check: start at lane N, WARPED, never counts).

## JAYWALK (the owner, Nov 17 — DECIDED, THE GO-LIVE REVIEW)
- JAYWALK is FEATURE-COMPLETE after H6B. The owner's calls on H6B's OPEN list: the look switch KEEPS its 1.5 s cross-fade · Downtown's edge shops partly off screen = fine (edge scenery) · the opening stretch has no landmark = fine (home) · the Blackbird's DAY tell = MUST be clearly readable (fairness) · the bridge behind the match chips, the first look switch's hitch, the fog's banding, the 3-digit count near the landmarks = fix.
- THE TWO DARK NIGHT TOWERS (Grok unavailable): the go-live review LIFTS them in our own copies (the rail yard's water tower + gantry, the airfield's control tower) — Grok's touch-ups may replace them later.

## JAYWALK (the owner, Nov 17 — DECIDED, BEFORE THE FLIP)
- THE AREA ARRIVAL: the approach sign readable in BOTH looks; + THE ARRIVAL BANNER at the crossing (the area's name big at the top of the screen + "LANE 50", ~2.5 s, timed with the arrival sound, never over the lanes).
- THE CAMERA + THE SOUNDS ARE PINNED for everyone at go-live: ZOOM 8 · STRAIGHT (the owner, Nov 17); the takes as picked (all A, except NEW BEST = B; the train = set B; the area arrival = the sparkle). The lab keeps its switches for itself; the game never reads the lab's settings.
- THE RUN CARD UPLOADS ONLY ON SHARE (the owner, Nov 17 — the review's storage finding): nothing is uploaded unless the player taps SHARE; kept 7 days as now.
- THE "WEBGL CONTEXT LOST" reports in the CITY were JAYWALK's own teardown (most likely) — fixed + proven here.

## JAYWALK (the owner, Nov 17 — DECIDED, THE GO-LIVE PASS)
- JAYWALK GOES LIVE: playable for everyone (config.js GAMES row), its meta + HOW TO PLAY + tile in the boot, its tab on THE BOARD.
- The database rules are RE-PUBLISHED by the owner (the review's + CITY F's) — the rules-live fixture follows.
- The owner's phone check moves to RIGHT AFTER this deploy, before his OPEN DAY switch (the site has no traffic yet; he has told no one).
- AFTER LAUNCH (not this pass): a small JAYWALK polish pass — a dark band behind the share card's cause line (the owner: yes), the far lanes dark after a real lost context, a car covering the lines' words in places. THE TRI-VISION never shows JAYWALK's face (a CITY bug, sent to the city chat) — not this pass's.

## JAYWALK (the owner, Nov 18 — DECIDED, THE POLISH PASS)
- YOUR TABLE = one centred grid (RANK | CARD | SCORE), equal side margins, every card the same size + left edge (the owner: "has to be centered or aligned better").
- THE SHARE CARD's cause line sits on a dark band (readable over the bright river at link-preview size) — the owner: yes.
- HOW TO PLAY gains ONE line: the Mothership ends a MATCH at 6:00 (everyone still in is lifted; farthest wins) — never in solo.
- THE DAILY (built later by the dailies chat): its personal best is labelled "DAILY BEST · 168 LANES" / "NEW DAILY BEST" (the games chat's suggestion; not the solo / match YOUR BEST).

## JAYWALK (the owner, Nov 18 — DECIDED, THE TOUCH-UP PASS)
- The owner's calls on THE POLISH PASS's OPEN FOR BEN: slim-card names = ONE line, shrink to fit, an ellipsis only as a last resort (accepted).
- THE SHARE PICTURE ALWAYS SHOWS THE KID: the frame is taken per cause at the moment the kid is still clearly SEEN (a vehicle / the Blackbird as now when he shows · WATER mid-splash, head + arms above · THE BLACKOUT / THE FOG as the wall reaches him · THE UFO mid-lift · THE MOTHERSHIP rising in the beam) — both looks.
- Words in the game's PINK over the play get a dark outline (the friend line's words, the ghosts' tags, any pink HUD word over the scene); the gold YOUR BEST words too where they need it.
- The player's OWN ROW in YOUR TABLE glows (a soft light in his own colour around his row + the pink rank) — never a pill, never shifting the grid.
- THE DAY END SCREEN's title sits on a soft dark fade at the top (readable on the bright day sky).
- The near-black far grass by night = LEFT AS IS.

## DAILY A / B — approved Nov 18
- COAST CLEAR: config CC_DIG_ON: 'down' | 'up' (default 'down'). 'down' = DIG mode digs on touch-down; buoys from the BUOY switch only (no press-and-hold). 'up' = exactly today's behaviour (dig on lift, press-and-hold = buoy). Both: the tile reacts the instant a finger touches it (presses in + a pulse), then shows a digging state until the server answers. The ping + surfacing stay.
- COAST CLEAR: the board sizes to the space actually left (header, owner readout line, DIG / BUOY); no row ever cut off at 375 / 390 / 402 / 430 wide, both looks.
- DAILY BEST for all four dailies, kept on the server, backfilled from past days: PASSWORD = fewest guesses (a lockout doesn't count) · COAST CLEAR = fastest clear (caught doesn't count) · THE DROP = longest time · JAYWALK = most lanes. Server in A, ticket in B.
- JAYWALK daily: dailySeed('jaywalk', day); MODES.daily (ends at THE MOTHERSHIP, ~5:00); score = lanes, then the earlier tick ('high'). 3 tries, best counts. Counts at the FIRST finished try (streak, XP once, THE SWEEP, PERFECT WEEK, THE THROWAWAY GATE). Best try = score / lists / PENTHOUSE / points. Everyone's scores unlock after the first try. Unused tries expire at 4 am. Practice never uses the day's seed.
- JAYWALK run path: hops go to a Firebase proof node as server-timestamped chunks (THE DROPPED SIGNAL rules); START + FINISH; the server replays the hops. No pauses, no resume: a refresh, hiding the app or THE ROOM WINS ends the try. Reuses THE DROP's bookkeeping only.
- The 4 conditions: (1) the server scores an unfinished try on the next start / today call or at the day's close; (2) THE ROOM WINS ends a try (banner text is B's: "TRY ENDED · N TRIES LEFT", no RESUME), the dy flag still set; (3) proof-node rules: append-only, server timestamps, nothing after FINISH or after the day ends, no 4th try, with rules tests; (4) prune proof nodes after ~7 days.
- JAYWALK points: a capped lanes curve in core/daily-points.js. ALL TIME = the shared average rule. THE SWEEP + PERFECT WEEK need all four live dailies. XP unchanged.
- JAYWALK ticket colour orange: night #ffa53a, day #e0661c (TICKET_INK; used in B).

## DAILY B — approved Nov 18
- JAYWALK's daily tries count for JAYWALK's four cards (as THE CARDS already says: "a counted match / daily") and raise YOUR BEST — server-judged results only.
- COAST CLEAR's dig timing stays a code switch only (`CC_DIG_ON`), never a player setting.
- JAYWALK's points cap stays at 300 lanes; Ben looks again after a week of real tries.
- THE SWEEP meter has one segment per LIVE daily (3 until JAYWALK goes live, then 4).

## DAILY FIX — approved Nov 18
- JAYWALK between tries: the big line reads "LAST TRY · 143 LANES" (today's score is the best try, not the last).
- SAVE YOUR KEY never pops over THE DAILIES screen; it waits until the player leaves it.
- JAYWALK's daily keeps the mood station (no own song set).
- Every PLAY button takes its own ticket's colour (TICKET_INK), both looks.
- The ticket number, THE PASSWORD's day stamp and the share card's thin lines get enough contrast to read on the phone.

## HIGH RISE — S1 (approved Nov 18)
- HIGH RISE (game id `highrise`, was STACK): a 3D neon glass-slab tower-stacking mini game. One tap drops each slab; the overhang slices off; a PERFECT snaps into place. Signs read HIGH / RISE stacked. JAYWALK is its benchmark + engine formula. Built on the beelink.
- THE ONE RULE: a pure engine — same seed + same tap log → the exact same run on any phone and the server (REPLAY = LIVE). Integers / fixed point only; no floats in the rules, no Date / Math.random / performance in the rules.
- Square slabs; the first slab ≈ 60% of the screen width. The slide alternates direction every floor (x then z); the seed picks only which end each slab starts from (fully off the tower).
- PERFECT = within 5% of the STARTING width (a fixed window; never shrinks). GROW-BACK: after 6 perfects in a row, each further perfect adds back 4% of the starting width on the cut axis, never past the start size.
- The FUSE: an untapped slab drops by itself at the end of its 2nd sweep. A short LANDING BEAT after each drop ignores taps.
- OUT: a complete miss → MISSED THE STACK · a slab under 5% of the start width → SLIPPED OFF · the fuse's drop misses / thins out → TOO SLOW (the fuse drop is otherwise a normal drop) · floor 200 in a match / daily → MADE IT TO THE MOTHERSHIP (a finish).
- MODES: MATCH = finish at floor 200 + a 6:00 cap · DAILY = floor 200 + a 5:00 cap · SOLO = endless. RANKING: height, then the earlier tick.
- THE SPEED CURVE is set by the bot sims to hit the targets (sloppy 30–60 s · good 2–3 min · near-perfect floor 200 ≈ 3:30).
- FAIR TAPS: a tap counts at the finger's touch (pointerdown event.timeStamp → its tick), not the next frame.
- THE LAB (highrise-lab.html) NEVER COUNTS: zero server calls, zero database writes, nothing from /api, the report, progression or the profile — a test proves it.
- The rest of the plan (looks, heights, flyers, match tapes, daily) lives in docs/highrise.md and arrives in S2–S5.

## HIGH RISE — S2 (approved Nov 18 — the owner's plan as pasted into Claude Code at 10:35 pm; the S2 prompt itself never reached the pass: it was built from this plan)
- S2 = THE NIGHT LOOK + SOLO on an UNLISTED page: **neonspeakeasy.com/highrise-play** — anyone with the link plays SOLO (the owner's brother tests it). Linked from nowhere.
- **NOTHING COUNTS UNTIL GO-LIVE**: no XP, no streak, no bests on the server, no YOUR TABLE, no cards, no share card — scores start clean at launch (the tuning may still change). YOUR BEST on the test page = THIS PHONE only.
- COUNTING (the judge wired into /api, the solo run node + the match proof node = ONE rules change, one re-publish) moved to S4. THE LAB (/highrise-lab) stays the graybox + never counts.
- SOLO PAST 200 KEEPS TIGHTENING (solo only): from floor 200 the sweep shortens every 10 floors so even a near-perfect player falls (target ≈ floors 300–400, 6–7 min). Match / daily unchanged (they stop at 200).
- RANKING: floor first; at the SAME floor (above all: the Mothership finishers) → MOST PERFECTS → then the earlier tick. Match + daily alike. The podium shows "182 PERFECTS".
- HIDING THE APP = NO PAUSE (JAYWALK's rule): the clock runs on, the fuse ends the run as TOO SLOW. The daily follows JAYWALK's daily rule.
- THE LOOK (night): slabs = smoked glass + neon edges, chrome; glass = reflections + a fresnel rim + lit edges — NOT three.js transmission. The overhang slices off and tumbles with sparks; a PERFECT snaps + pulses a ring of light; grow-back. Instanced slabs, pooled falling pieces, GPU sparks; JAYWALK's tiers, warm frame, lost-context rebuild; a measured 60 fps. The HDRI pre-shrunk to a small reflection map (the night one: its upper, sky half only); only the active look's loads.
- THE CAMERA: diagonal (~45° turn, ~30–35° down, a narrow lens), climbing with the top slab. HUD: the big floor number + the band's name at the top; the announcer lane under it; (the altimeter = the match, S4).
- THE HEIGHT AREAS (painted plates cross-faded as you climb; each band its own slab colour set): 0–25 the harbour rooftops · 25–60 the skyline · 60–110 the clouds · 110–170 the stars · 200 THE MOTHERSHIP · solo beyond: deep space. Only the current look's set loads; only the current band + the next in memory; plates drift slower than the tower; bands cross-fade over ~8 floors (~12 at the 2→3 seam).
- THE LINES: YOUR BEST = a GOLD tape (a thin outline band, no fill) on the tower at your best floor; while it is ABOVE you it is a right-edge tag "BEST 57 ▲12" (never over the drop zone); crossing it → the gold band appears at that floor with a flash + NEW BEST. (THE NEXT FRIEND = the same in PINK, from S4's counting on.)
- THE SOUNDS: a SOUND AUDITION like JAYWALK's (pick vs backup / in-code variants, COPY MY PICKS). THE PERFECT CHIME climbs a bright major-pentatonic scale, one step a perfect in a row, holding at the top after 8. Triggers: drop (every landing, a slight pitch vary) · perfect · slice · falling-piece ~0.1 s after · grow-back · streak (every 10) · out · pass (match) · band-arrival.
- THE ASSETS (Grok — Downloads\grok\highrise, approved Nov 18): plates\ night-1…5 (+ the day set for S3) · hdri\ night.hdr (Shanghai Bund) + day.hdr, Poly Haven CC0 · sfx\ 1-drop … 9-band-arrival (CC0; 3-slice-v2 + its -b) · cards\ (S3 / S4) · mockups\ highrise-night.png / highrise-day.png (the approved look).
- THE FLYERS (the Blackbird OR an F-22 pair · the UFO · THE MOTHERSHIP) + the DAY look + deep space + the 2 cards' art = S3. THE MATCH + counting = S4. THE DAILY = S5.
- The model: FABLE; if its credits run out mid-pass, finish on Opus 5.5 high.

## HIGH RISE — S2 FIX (approved Nov 19)
- Ben's phone check of S2: the glass, the sliding slab, cuts + sparks + the perfect ring and the backdrops all approved; 60 fps at tier 2 on his iPhone — but RANDOM LAG spikes he can feel.
- YOUR BEST tape = a THIN glowing gold OUTLINE round the tower (not a solid band — it read as a slab).
- The end screen gets the STANDARD FOOTER: one big solid glowing PLAY AGAIN bar in HIGH RISE's accent (no pill shape); tap-anywhere-after-0.6 s stays.
- The sounds ship compressed (not WAV).

## HIGH RISE — S3 (approved Nov 19)
- Ben's S2 FIX check pending on the phone (HITCH line). Ben's SOUND PICKS (final): ALL A — drop A (as recorded) · perfect A (the chime starts an octave down) · slice A (the glassy snap) · falling-piece · grow-back · streak · out · band-arrival · pass all A. The B takes leave the game.
- NO DAILY for HIGH RISE (Ben, Nov 18): the seed barely changes play. The engine's daily mode stays unused. (Parked idea for later only: a one-shot "TODAY'S TWIST" daily.)
- THE LOOK SWITCH: day / night follows the real sun (AUTO, the site's own sun rule as JAYWALK's); the test page's start screen has AUTO / DAY / NIGHT (remembered on this phone, try/catch); a switch cross-fades in 1.5 s; only the active look's plates + reflection map are kept, the other prewarmed on switch (no hitch).
- THE DAY LOOK: frosted glass + polished chrome rims, soft colour showing through (pastel per band), sunlit from one side, the day reflection map; the SLIDING slab gets a stronger colour + an edge glow so it never washes out.
- THE FLYERS (spectacle only, never hazards, never over the play zone): the seed's flyerFor picks THE BLACKBIRD or AN F-22 PAIR at floors 35–45 · THE UFO (AMBER rim lights + VIOLET underglow, no beam, no ground ring — never like JAYWALK's) around floor 85 · THE MOTHERSHIP seen from ~180, colossal at 200.
- FLOOR 200: SOLO flies past the Mothership into DEEP SPACE (a moment, then on); MATCH = THE FINISH (white-gold light pours onto the top slab → MADE IT TO THE MOTHERSHIP, gold) — previewable on the test page with ?mode=match (nothing counts).
- THE 2 CARDS' ART is prepared in S3; the cards are added + awarded in S4 (server-judged runs only, hidden until go-live).

## HIGH RISE — S4A (approved Nov 19)
- Ben's S3 check: day + night looks, flyers, the Mothership and the gold-light finish all APPROVED. (His HITCH run comes later.)
- SOUND SYNC (Ben, Nov 19 — "sometimes the sound isn't in sync with the blocks"; he plays with MUSIC OFF, phone speaker): cause = PODCAST MODE naps the context 150 ms after each sound and an effect must wake it (a variable iOS delay). FIX: a game holds the context AWAKE while a run is LIVE (naps again on the start / end screens; the 'ambient' session unchanged so podcasts keep playing); every sound decoded before the first tap (no late path in play). Applied to HIGH RISE + JAYWALK.
- S4 SPLIT: S4A = sound sync + the hidden cartridge (owner-only, solo) + counting built OFF · S4B = THE MATCH.
- COUNTING stays OFF until go-live behind ONE server switch; while OFF the server judges every cartridge run + shows "WOULD COUNT" on the end card, awards nothing.
- XP + THE STREAK: a counted HIGH RISE solo run / match gives XP + keeps the streak, by JAYWALK's rules.
- THE CARDS: ABOVE THE CLOUDS (floor 60, one run, any mode) · TOP OF THE WORLD (floor 200) — in the catalog, HIDDEN until go-live, awarded only from a server-judged run once counting is ON.
- THE NEXT FRIEND = a PINK thin tape (the gold tape's style), the lowest friend best above you from YOUR TABLE; above you = a right-edge tag "LIAM 57 ▲12"; one friend at a time; solo only.
- A MATCH: each phone in its own day / night look (JAYWALK's accepted rule).

## HIGH RISE — S4A FIX (approved Nov 19)
- Ben's iPhone (?fps=1, Safari): 60 fps average but HITCH 88 (day, floor 83) and HITCH 52 (night, floor 53), the last cause "gc 41 ms" both times — about one 2–3-frame stall per floor = the "random lag". The S2 FIX cut garbage 6× on the PC; Safari is far more sensitive. TARGET: ZERO allocations in a live run's steady state (the only reliable way to HITCH 0 on iOS).
- THE UFO: its amber rim lights on the FAR side showed THROUGH the hull (dimmed to 40%, drawn as glows on top). Far-side lights must be fully hidden, fading in / out as they round the rim; both looks.
- THE PINK FRIEND TAPE: a WHITE core inside the pink glow (it read only by its glow over the rooftops' pink slabs).
- THE ICON = "A · THE TOWER" (Ben's pick, Downloads\NEON\highrise-icon-options.png): a cyan isometric stack + the pink slab dropping on top.
- S4B decided: only THE OWNER can start a match (in a room he hosts); others join and play; fewest players 2; anyone who joins mid-match WATCHES until the REMATCH.

## HIGH RISE — S4A FIX, THE ADD-ONS (the owner, Nov 19 — through THE ADD-ON INBOX, built in the same pass)
- THE WELCOME (START) SCREEN = "A · THE SIGN" (his pick, Downloads\NEON\highrise-welcome-A.png): no box / panel — the sign big in the sky, the real tower standing low with a first slab sliding in, YOUR BEST as the real gold tape + its tag, TAP TO START big at the foot.
- THE END SCREEN = "A · THE HERO NUMBER" (his pick, Downloads\NEON\highrise-end-A.png): the cause small → the floor number huge → FLOOR · THE BAND → the stats strip (PERFECTS · BEST STREAK · YOUR BEST) → the tower still lit under it (your best above you = a dashed gold outline) → the PLAY AGAIN bar.
- A PINK FLASH WHEN A RUN ENDS (his iPhone, "at the final screen"): find it, kill it at its source, a test that fails on a pink large-area frame.
- THE GROW-BACK SOUND IS TOO HARSH ("more pleasant on the ears — a healing / soothing sound"): five candidates as takes 1–5 on the SOUNDS sheet, heard in context, his pick remembered on the phone; default take 1; the next pass keeps the pick and removes the other four.

## HIGH RISE — S4A FIX 2 (approved Nov 19)
- Ben's iPhone after S4A FIX: HITCH 114 (day, floor 99: gc 40 · TAP 46 · unknown 28) / HITCH 95 (night, floor 90: plate 1 · gc 27 · TAP 30 · unknown 37). He does NOT feel lag in play — but THE UFO visibly JUMPS on every slab landing (the landing frame runs long; the flyer skips). The biggest named cause is now "tap" = the landing frame.
- The beelink can't reproduce iOS stalls → measure ON THE PHONE: a ?trace=1 breakdown.
- UFO lamps hidden: approved. The pink flash: gone (Ben checked). Welcome A + end A: in.
- GROW-BACK = #1 "Heal Restore" by Qvantor (Freesound 878621, CC0) — FINAL (Ben's pick); takes 2–5 + their credits removed.
- Multiplayer stays S4B (the cartridge is solo-only until then).

## HIGH RISE — S4B (approved Nov 19–20)
- THE END SCREEN = JAYWALK'S STANDARD (replaces design A; mockup Downloads\NEON\highrise-end-jaywalk-style-v2.png): header "HIGH RISE · SOLO" (HIGH hot pink, RISE cyan, "· SOLO" lavender; "· MATCH" in a match) → the cause in saturated hot-pink neon (MADE IT TO THE MOTHERSHIP = gold) → the floor HUGE, white with a cyan glow, "FLOORS" under it → "YOUR BEST · N" gold + one line "N PERFECTS · BEST STREAK N" → YOUR TABLE slim cards right under the personal numbers → the shared universal footer (PLAY AGAIN · SHARE | CITY). No 3-column stats strip, no dashed tower line. Never all white: the colours are real neon.
- THE SHARE IMAGE moves from S4B to THE REVIEW.
- THE LAG (Ben's iPhone trace after FIX 2): our code ≈ 1 ms in every slow frame; ~1.5% of frames ≈ 40 ms, ALL "browser" (Safari paint ≈ 24 ms), spread over the run, never on landings; one 65 ms first-time set-up at floor 80 (seam+flyer+later). Plan: pre-warm everything before the first tap + a `?lean=1` A/B switch; rebuild the over-the-game effects only if lean clearly wins on Ben's phone.
- `?floor=N` shortcut floors never count as perfects / streak (test-page bug).
- The UFO glide through landings: confirmed smooth on Ben's iPhone.
- THE MATCH (decided): only THE OWNER starts it (a room he hosts), 2–8 players, a mid-match joiner WATCHES until the REMATCH; the same seed for everyone (THE FIRST GO, server time), each player's own `hr` proof node, the server replays every run; RIVALS = HEIGHT TAPES + THE ALTIMETER — the tapes never block the play (a rival above = a right-edge tag "ALEX ▲3", the 3 nearest, merged when they would overlap, dim while a slab slides); OUT = WATCH (the leader first, tap = the next, tap the altimeter = that player); the announcer calls passes + streaks; Call the Winner; floor 200 = the Mothership (most perfects breaks ties, then the earlier tick), the 6:00 cap = TIME'S UP; each phone its own day / night look; XP + the streak by JAYWALK's rules behind HIGHRISE_COUNTS (off).
- THE RULE-SET TABLE: every rule number in ONE table, today's only entry "classic"; a run records its rule set, the judge rejects an unknown one; nothing changes in play.
- THE RULES GAP shared with JAYWALK (a host on a modified client can delete his own live proof tree) is closed for `hr` + `jw`.

## HIGH RISE — S5: BEN'S NOTES (approved Nov 20)
- THE ROADMAP from here (Ben, Nov 20): S5 (Ben's notes) → THE REVIEW = REVIEW ONLY (a fresh read-only audit, changes NO code, a ranked findings report for Ben to pick from) → REVIEW FIX (Ben's picks) → GO-LIVE.
- THE ALTIMETER GOES (Ben: "a bunch of moving text… movement in the corner of your eye… only distracting"). THE PLACE NUMBER replaces it: ONE big still number in a corner ("3RD / 8"), readable at a glance; it changes only when your place changes (a short pulse up / down); never moving text. Rivals stay ON THE TOWER (the tapes + the right-edge tags — Ben LIKES the neon tape left where a rival fell). The full ranked list appears ONLY in WATCH (when you're out): big rows, tap a name = jump to that player.
- DROP TIMEOUT = 18 s (Ben — match JAYWALK; S4B had 12 s).
- THE LAG A/B on Ben's iPhone (day look both): normal 76 slow frames of 5,268 (1.44%), HITCH 75, Safari ≈ 24–28 ms per slow frame · LEAN 43 of 6,187 (0.70%), HITCH 42, Safari ≈ 16–18 ms. Pre-warm works ("SET-UP AFTER START: none"). → LEAN CLEARLY WINS: half of Safari's slow frames are our over-the-game effects. Rebuild them to stop repainting, same look.
- THE SHARE IMAGE = Ben's approved mockup (Downloads\NEON\highrise-share-image.png) — moved back from THE REVIEW into S5.
- THE BILLBOARD = B1 (Downloads\NEON\highrise-billboard-B-v2.png, the TOP one); ONE billboard only; "OPEN NOW" (not NOW OPEN). Built as art in S5; the CITY chat installs it at go-live.

## HIGH RISE — THE REVIEW (approved Nov 20 — REVIEW ONLY: no code changes; the report: docs/games/passes/highrise-review.md)
- THE LAG IS CLOSED (Ben's iPhone after S5: normal 0.96% slow frames vs lean 1.02% — our effects cost nothing now; the rest is Safari's own).
- THE SHARE CARD IS REDESIGNED (Ben, Nov 20 — he hated S5's live-frame card: a short pale day stack at floor 14 with the missed slab frozen like a bridge). NEW = "B · THE POSTER" (mockup Downloads\NEON\highrise-share-B.png):
  - 1080 × 1350, full-bleed, NO inner frame box, ALWAYS the night look.
  - Top: "HIGH" pink + "RISE" cyan neon, with "SOLO · NEONSPEAKEASY" (or MATCH) small under it.
  - The floor HUGE (white-hot, cyan glow) in the sky, with "FLOORS · BAND" under it.
  - A tall glowing neon tower rising from the bottom, its top under the number. NO flyers.
  - Bottom: the cause in big pink neon, then "N PERFECTS · NAME", then the kit's foot.
  - The picture = PRE-RENDERED hero shots from the real game (the billboard's poster-mode pipeline), one per band: rooftops · skyline · clouds · stars · deep space, plus a GOLD Mothership finish. Never the live frame.
- BEN'S DECIDED CHANGES for REVIEW FIX:
  - (1) THE TOP HUD is bunched up: "8TH / 8" runs into "THE ROOFTOPS"; the floor, band, clock and PERFECT ×5 read as one cluster. → The floor big + centred, with the band + clock centred narrow under it. THE PLACE NUMBER alone in the TOP-RIGHT corner ("8TH" big, "/ 8" small under it). The callouts under everything, with room.
  - (2) SPECTATE is out of sync. Ben, watching GUS: "it goes past, and then it snaps back on top and drops". → WATCH plays the watched player back on a short delay, from their landed taps' own ticks, so their slab slides and drops exactly where they tapped; no snapping.
  - (3) THE SHARE CARD → B · THE POSTER + the 6 hero shots.
  - (4) Claude's rec, Ben to confirm: THE PLACE NUMBER's ties use the final ranking's rule (floor → most perfects).
- Live JAYWALK solo WORKS on Ben's phone (Nov 20) → the failing e2e-jaywalk PLAY NOW check is a test problem, likely the 4 am day line → the JAYWALK chat's inbox, not HIGH RISE's.

## HIGH RISE — REVIEW FIX A: THE MATCH (approved Nov 20 — the report: docs/games/passes/highrise-review.md)
- BEN'S CALLS on the review (Nov 20, all of Claude's recs):
  1. PLACE TIES = floor → most perfects (the final ranking's rule), in THE PLACE NUMBER AND the WATCH list.
  2. A COUNTED MATCH RAISES YOUR BEST (like JAYWALK; the server already does). Runs that never counted never set it.
  3. THE PROOF PASS (the review's MUST 2 — the host-trust holes, JAYWALK + HIGH RISE together, ends in a re-publish) runs AFTER go-live, BEFORE strangers are invited. Not in REVIEW FIX A; `jw` + `hr` rules untouched for it here.
  4. A silent phone stays out after 18 s (JAYWALK's value).
  5. GO-LIVE (a later pass — recorded only, nothing built now): HIGH RISE counts toward the weekly "5 different games" goal · it gets its own BOARD tab like JAYWALK · THE DAILY CEILING stays 20 for every game · /highrise-lab is deleted at go-live (like JAYWALK's) · the two cards' lab marks removed.
- The `hr` rules ARE published (Ben re-published S4B's file — Downloads\NEON\database.rules.nov20-s4b.json — on Nov 20; it equals database.rules.json). The repo's record updated: database.rules.json → tests/fixtures/rules-live.json, the ack deleted (THE RULES-LAG; the review's MUST 1 closed).
- The share card redesign (B · THE POSTER) is REVIEW FIX B, not this pass.
- GO-LIVE ORDER (the review's MUST 4): the CITY pass (HIGH RISE's billboard + roof sign + blade, lit only by the go-live switch) lands BEFORE the go-live flip; JAYWALK's boot budget needs ~0.3 KB more room at the flip (trim comments, or a named raise).
- THIS PASS (REVIEW FIX A): G1 THE TOP HUD (the floor centred, band + clock narrow under it, THE PLACE NUMBER alone top-right, the callouts under all of it, every gap ≥ 16 px at 390 × 844) + WATCH's list off the slab's way in · G2 SPECTATE IN SYNC (the watched player played back on a short delay from their landed taps' own ticks — no slide past, no snap back) · G3 the match fixes (the place ties, a GO alone is not a player, a host hiccup at GO, GHOST names, YOUR BEST = counted runs, the match E2E's daytime red).

## HIGH RISE — REVIEW FIX B: THE SHARE CARD · THE DAY END SCREEN · THE WOULD COUNT LINE (approved Nov 20)
- THE SHARE CARD IS REDESIGNED (Ben, Nov 20 — he hated S5's live-frame card: a short pale day stack at floor 14, the missed slab frozen like a bridge; a live frame only looks good when the moment is good, and most runs end low). NEW = "B · THE POSTER" (Ben picked it from 3 prototypes; mockup Downloads\NEON\highrise-share-B.png; NO JETS / no flyers). Always the NIGHT look. The picture = pre-rendered hero shots from the real game, one per band (ROOFTOPS · SKYLINE · CLOUDS · STARS · DEEP SPACE) + a gold Mothership finish. Never the live frame.
- THE DAY END SCREEN (Ben: "that's perfect" — mockup Downloads\NEON\highrise-day-end-screen.png, the RIGHT side): a day run's end screen keeps its dark style (neon only glows on dark; every game's end screen is dark), but the day sky + the player's real tower show through a dark tint instead of a solid black backdrop. Night unchanged.
- THE WOULD COUNT LINE fits on the phone (it ran off the right edge at 390 × 844) and never says NEW BEST unless it is one (it showed NEW BEST at 113 with a best of 119).
- THIS PASS: G1 the six hero shots (the poster pipeline) · G2 the share card = B · THE POSTER · G3 the day end screen + the WOULD COUNT line · G4 with room: SHOULD 7 (the F-22's 1.1 MB before the first tap) + the flyer shot script.

## HIGH RISE — THE GO-LIVE (approved Nov 20 — + the day end screen fix + the share card's type)
- THE DAY END SCREEN (Ben on his iPhone after FIX B: grey murk, no blue sky, the tower a blurred grey blob — NOT the approved mockup `Downloads\NEON\highrise-day-end-screen.png`, the RIGHT side) → fixed in this pass, Group 1: a NAVY-BLUE tint (never grey / black — the sky stays blue), dark ONLY behind the text block at the top (4.5 : 1 kept there), the middle + lower area much lighter (the sky + the tower show), far less blur (a soft touch), the camera pulled back so the WHOLE top of the player's tower is in frame with its neon edges — never a giant close-up block. Day runs only; night unchanged; the layout, colours, glow + buttons unchanged.
- THE SHARE CARD'S TYPE (Ben, from the real card in Messages: "FLOORS · THE ROOFTOPS" in small wide-spaced cyan blurs + confuses; mockup `Downloads\NEON\highrise-share-floors-fix.png`, the RIGHT side — its tower is an old mockup) → "10 FLOORS" together (FLOORS bold cyan, tight, on the number's line), the BAND on its own line under it in PINK neon, bigger + bolder, tight. The gold Mothership card: the same layout in gold. Group 2. The hero shots stay as they are: A CLEAN BREAK, NO sparks (never regenerated).
- THE ORDER from here (Ben + the CITY chat, Nov 20): GO-LIVE (this pass — HIGH RISE playable + counting, HELD BACK from the city's signs: THE SIGN HOLD) → THE PROOF PASS (JAYWALK + HIGH RISE host-trust holes; before strangers are invited; ends in a re-publish) → THE CITY PASS (the CITY chat: the B1 billboard, the roof tube sign HIGH / RISE, the blades, the rotation HIGH RISE → JAYWALK → HOLD'EM with THE DROP removed — and it LIFTS THE SIGN HOLD).
- GO-LIVE decisions (Ben, Nov 20): TOP of the game list with the NEW tag · counts toward the weekly "5 different games" goal · its own BOARD tab · THE DAILY CEILING stays 20 for every game · /highrise-lab deleted · the two cards' lab marks removed.
- THIS PASS: Step 0 (this) · G1 THE DAY END SCREEN · G2 THE SHARE CARD'S TYPE · G3 THE GO-LIVE FLIP (HIGHRISE_COUNTS on, playable for everyone at the top with NEW, its icon THE TOWER, its BOARD tab, the weekly goal, the lab deleted, THE SIGN HOLD, the boot budget) · the close (a fresh-eyes review, the full local run, ONE ci-tagged push, the live site read-only).

## THE PROOF PASS — JAYWALK + HIGH RISE (approved Nov 20 — the host-trust holes · JAYWALK's GO fixes · CI green · the boot budget · a verified solo run is a counted play)
- HIGH RISE WENT LIVE (Nov 20, the GO-LIVE pass): counting on, top of the shelf with NEW, its BOARD tab, THE SIGN HOLD in force (the CITY pass lifts it). Ben's phone check: all good. The two cards (ABOVE THE CLOUDS, TOP OF THE WORLD) stay shipped as they are (Ben, Nov 20).
- THIS PASS (Ben, Nov 20): THE PROOF PASS for BOTH games together, before strangers are invited, + the CITY chat's request "a verified solo run is a counted play" (THE BOARD). Ends in ONE rules re-publish. Then THE CITY PASS (CITY chat).
- THE GROUPS: G1 THE HOST-TRUST HOLES (the review's MUST 2 a / b / c, `jw` + `hr`, one shared design: step 1 the phones re-send + the server's two guards, step 2 the `t0` stamp + the rules; the proof-write code shared by both games; ~25 rules tests — the review's SHOULD 9) · G2 JAYWALK'S GO FIXES (REVIEW FIX A's host-hiccup fix + "a GO alone is not a player" for JAYWALK; HIGH RISE's "own phone missed GO" case) · G3 CLEANUP (GitHub's `tests` job green again; JAYWALK's boot budget a named raise) · G4 A VERIFIED SOLO RUN IS A COUNTED PLAY (the inbox's Nov 20 2:17 pm entry, exactly as written; last, time-boxed).
- THE RULES RE-PUBLISH is Ben's, by hand: the file saved as Downloads\NEON\database.rules.nov20-proof.json; THE ORDER worked out + tested on the emulator (old rules + new code, new rules + old code, both games) so no live player ever breaks.

## THE CONSOLE FIX — "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST" (approved Nov 20 — JAYWALK + HIGH RISE + the other games' host audit)
- THE PROOF PASS shipped Nov 20 (c6534127). Ben re-published `Downloads\NEON\database.rules.nov20-proof.json` + ran THE BOARDS' BACK-FILL. His phone checks: JAYWALK + HIGH RISE solo both count ("TODAY'S SOLO XP DONE" — capped, counted); THE BOARD lists the solo-only friend; YOUR TABLE live.
- THIS PASS (Ben, Nov 20 — "let's do it now"): THE CONSOLE FIX for the hole the proof pass's review found — a modified host can END A MATCH FOR EVERYONE BUT HIMSELF (writes `game/phase: 'final'` or moves the room on → every honest phone leaves its live run → he plays on, reports, wins). Plus an audit of the other games' matches against a modified host.
- THE GROUPS: G1 THE RULE (a phone with a LIVE proven run plays it to its own end, writes its end, THEN follows the room; the server holds a report — 425 — while any on-time node is still live, the cap ends the wait; the podium waits the same way) · G2 the other games' host audit (fix only what is cheap + fits G1's rule; the rest ranked in the pass log + the inbox) · G3 a cap on how many match trees a host opens in his room (rules + a test).
- THE RULES RE-PUBLISH (only if needed) is Ben's, by hand: `Downloads\NEON\database.rules.nov20-console.json`, the order worked out so no live player ever breaks (the code first, the rules whenever after).

## JAYWALK J1 — SPLITS · THE MATCH MOMENTS · THE NIGHT GLOW FIX (+ the city's END-SCREEN HEADER fix) (approved Nov 21 — the owner, Nov 19–21, from friends' feedback)
- Built on THE PROOF WRITER (`js/games/kit/proof-writer.js` + `proof-io.js`) and THE CONSOLE FIX (`view.js#holdsRun` / `runLive`) — never around them.
- J1 · SPLIT TIMES every 50 lanes (50, 100, 150, 200 …) on every run's end card (solo, match, daily) — a box ONLY for a split actually reached; NEW BEST marks per split; the personal best splits kept by the SERVER from its own replay (never a phone's claim). Daily tries record their splits too (for J3's time boards — J3 builds the boards; lanes stay the daily's score).
- THE MATCH MOMENTS: a bigger order list (~22 pt rows; out = red X + crossed-out name); "MIA IS OUT · 87 LANES · 3 LEFT" banner (the player's colour, ~1.5 s, a soft sting, close outs merge "MIA + LIAM OUT"); a small SEMI-TRANSPARENT RED X where an out player's ghost fell (if on screen), their name small above it, fades ~1.5 s; HEAD TO HEAD + the SIREN only when a 3+ player match narrows TO two (never at the start): the big text, a red screen-EDGE pulse speeding up with the siren, one flash at its peak, then a small LIVE DUEL STRIP at the top for the rest of the duel ("BEN 142 · JUSTIN 138"); a 2-player match: no siren ever, the duel strip from the start; LAST ONE STANDING + the lead ("+23 LANES AHEAD · KEEP GOING") when everyone else is out. Every "out" keys off that player's OWN end of run (their node's `e` / the console fix's signal) — never the host's word. Nothing covers the lanes; Reduced motion = a steady glow, no pulse.
- THE NIGHT GLOW FIX: the bloom pass draws the solid scene as depth-only occluders first, so a light behind a truck / car / train / tree makes no glow on top of it.
- THE END-SCREEN HEADER (the city's ask, the owner's call Nov 21): a game WITH modes shows its MODE in place of SOLO / MATCH ("PRISM DROP · SCORE RUSH" / "· BATTLE" / "· SURVIVAL", "HOLD'EM · CASH" / "· TOURNAMENT"); games without modes (JAYWALK, HIGH RISE, OVERCLOCK — QUICK only; its "6 CHALLENGES" stays out) keep "· SOLO" / "· MATCH".
- THE GROUPS: G1 THE NIGHT GLOW FIX (`night-fx.js#createBloom`) · G2 SPLIT TIMES (the engine → the server's replay + best splits → the end card) · G3 THE MATCH MOMENTS (+ three original sounds, CC0 1.0 Ben) · G4 THE END-SCREEN HEADER (`ui/fin-neon.js`) · G5 TESTS; THE FRESH-EYES REVIEW before the final run; ONE tagged final push. JAYWALK's per-game budget is never raised. No rules change expected.

## JAYWALK J2 — EVEN STARTS · THE BLACKBIRD BECOMES A REAL THREAT · COURSE RULES v2 (approved Nov 21 — the owner, Nov 19–21)
- Built on THE PROOF WRITER (`js/games/kit/proof-writer.js` + `proof-io.js`), THE CONSOLE FIX and J1 — never around them.
- EVEN STARTS: no course opens on a free run to 50 (friends got "a wide open straight path") — v2 tightens the spread of the opening (the calm first lanes stay), the same overall difficulty curve.
- THE BLACKBIRD BECOMES A REAL THREAT (today a kid crosses its 2-lane path in ~0.27 s and the jet goes off every 7–10 s: a blind cross is hit ~5 % of the time and most players never see it): wider RUNWAYS (3–4 flight lanes, each its own staggered jet), a faster rhythm, a deadly glowing AFTERBURNER TRAIL lingering ~0.7 s after each pass, more often (from lane 120, more from 250, THE AIRFIELD full of them); every lane keeps ≥ 1.5 s of tell (MIN_TELL_TICKS) and every runway is proven passable.
- THE SOUND RULE: the radio crackle only when a runway is within ~3 lanes ahead, once per runway visit, ~8 s cooldown, rotating 3 takes; later tells = the runway lights + a soft runway tick; every jet pass keeps its full scream + boom but fades with distance (off-screen = silent); the burning trail plays a real fire flicker. The warning stays VISUAL (fair with sound off).
- COURSE RULES v2: a course is a pure function of (seed, course version). v2 switches on at the 4 am Eastern daily turn after this ships (2026-11-22 09:00 UTC; if this pass pushes after that moment, the next 4 am) — never mid-day. A run's version travels in its proof; a run without it (old-code phones, accepted until 2026-11-27 09:00 UTC) or started before the switch replays as v1. A day's daily uses the version in force at its 4 am.
- J1 leftovers (the owner took every recommendation): the lab's "zero server calls" line is CORRECTED (the shared audio engine may send one anonymous count on leave — don't block it); J1's calls stand (no NEW BEST on a first split, no OUT banner on your own phone, the siren for watchers too, LAST ONE STANDING on the survivor's phone only, the duel strip's leader triangle).
- THE GROUPS: G1 COURSE RULES v2 (the plumbing first — v1 byte-for-byte) · G2 EVEN STARTS (v2) · G3 THE BLACKBIRD v2 (runways, rhythm, the trail, frequency, the look) · G4 THE SOUNDS (the rule + three new files) · G5 THE HARD LIMITS (≤ 64 draw calls, 60 fps at 4× CPU, the 2,600 KB line never raised) · G6 TESTS; THE FRESH-EYES REVIEW before the final run; ONE tagged push.

## JAYWALK J2 FIX — THE BLACKBIRD YOU CAN SEE + A PREMIUM DAY RUNWAY (approved Nov 21 — the owner)
- (Nov 21) J2 FIX. THE BLACKBIRD must be SEEN, not just felt: slower across the screen (~0.6–0.7 s to cross the 390 view at the first runways, faster deeper in, the Airfield fastest) + a short white vapour trail behind it; the per-lane warning shortened 1.6 s → ~1.2 s so the threat stays about the same. These are v2 numbers, changed BEFORE v2 goes live (2026-11-22 09:00 UTC); after this pass v2 is FROZEN like v1.
- (Nov 21) DAY RUNWAY looked cheap (owner): the big glowing amber/red lamp balls + the solid flame cones. Day lamps = small crisp fixtures with a sharp bright pip, blinking in sequence during the warning, no big glow halo by day. Day trail = HEAT, not neon: a scorched dark streak, a thin white-hot centre line, see-through soft-edged blue-white flame tongues standing up (blue only stands up — never on the ground: blue on the ground = water), a faint heat shimmer, smoke wisps as it dies. The chevron arrows stay as they are.
- (Nov 21) NIGHT runway stays exactly as shipped by default (owner: "looks amazing"). The same new lamps + flames are built for night behind a LAB-ONLY switch (&rwnight=new) to compare; a later one-line add-on flips it if the owner prefers it.

## JAYWALK J3 — THE DAILY: TIME BOARDS · THREE TRIES ALL DAY · THE RED SNEAKER (approved Nov 21 — the owner)
- (Nov 21) J3 — JAYWALK DAILY TIME BOARDS: tabs MOST LANES (first, the default) then FASTEST TO 50 · TO 100 · TO 150 … — a tab for EVERY 50 that anyone reached that day ("as high as the guy goes"; no tab for a split nobody reached); the tab row scrolls sideways; TODAY only, for YOUR TABLE and EVERYONE (ALL TIME stays the lanes average); times = the SERVER's replay splits; each player's best per split from ANY of their 3 tries; equal times share a place; the time boards never affect daily points / ALL TIME / the lanes result. Solo stays personal-best splits only.
- (Nov 21) J3 — the share card adds ONE small best-time line under the big lanes number ("TO 100 · 1:14" — the player's highest split reached today, best time).
- (Nov 21) J3 — THREE TRIES ALL DAY (owner): the server already allows 3 tries any time until 4 am, best counts. The phone fixes: REMOVE the STOP button (a try ends only by a hit or THE MOTHERSHIP at 5:00); DONE → "COME BACK LATER" (goes back, NEVER marks the day done — no markTriesDone); the ticket keeps "TRY AGAIN · n TRIES LEFT" + the best so far all day; ADMITTED only after the 3rd try or at 4 am. Leaving / hiding the app mid-try still ends that try (no peeking at the course). One try played = that try is the day's result.
- (Nov 21) J3 — THE SNEAKER mark's upper back to RED (the owner's original pick; CITY H2 set it to the house pink '#ff4fc4'): core/marks.js jaywalk tube 1 → a neon red (~'#ff3344', tuned so it glows red, not orange or pink, at 24 / 40 / 64 px, night + day). Sole/laces white + cyan speed lines unchanged. One definition → PLAY sheet, signs, card art, share image follow. The daily ticket's own colour is the HIGH RISE chat's.
- THE GROUPS: G1 THREE TRIES ALL DAY (the phone: no STOP, COME BACK LATER, the ticket from the server's tries) · G2 THE TIME BOARDS (the server's day split board + the tabs on SCORES · TODAY + the share line) · G3 THE RED SNEAKER. No rules change expected; JAYWALK's room budget untouched (the daily run module stays outside the preload graph). SHARED-FILE GUARD: the HIGH RISE chat owns the ticket inks (`js/daily/ticket-art.js` INK rows) — J3 never touches them.

## JAYWALK J4 — WINTER: SNOW · CHRISTMAS · WET NEON STREETS (approved Nov 21 — the owner)
- (Nov 21) J4 — JAYWALK WINTER: a cosmetic skin only (gameplay identical) in TWO LAYERS by date. WINTER Dec 1 → Mar 1: snowy ground, plowed dark roads with slush edges, the round trees → snow pines, some bushes/planters → snowmen; a dusting on Dec 1 building to full snow by ~Dec 24, full Jan–Feb, melting over the last week of Feb (patchy, grass returning), gone Mar 1. CHRISTMAS Dec 1 → Jan 6: lit Christmas trees (code-drawn twinkling lights) + presents replacing some pines — a few on Dec 1, more each week, the most on Dec 24–25, all down on Jan 7. Winter props REPLACE existing props, never added on top. No winter sounds.
- (Nov 21) J4 — FALLING SNOW on ~half the winter days, picked from the day (same for everyone), ALWAYS on Dec 24 + 25; each snow day light or heavy. Ground snow on every winter day. HEAVY SNOW MUST NOT AFFECT DIFFICULTY: purely visual, see-through flakes, the big near-camera flakes kept off the lane in front of the kid, headlights / tail lights / train warning / runway lights drawn over the snow.
- (Nov 21) J4 — WET NEON STREETS (owner: "do it all"): night only, ALL YEAR, stronger + glossier on winter nights; soft coloured reflections of headlights / tail lights / neon in the asphalt, inside the road material (no draw calls). Ships OFF in the live game, ON with the lab switch; a later one-line add-on turns it on if the owner approves.
- (Nov 21) J4 — the winter models load as their own SEASONAL PACK (only Dec 1 → Mar 1, or when the lab forces a date) — outside JAYWALK's 2,600 KB line, with its own cap (≤ 150 KB).
- Props: Kenney Holiday Kit 2.0 (CC0) via Grok — Downloads\grok\jaywalk\winter\ (christmas-tree [decorated], christmas-tree-b [plain — for code lights], snowman, present-small, present-large, snow-pine, candy-cane). Grok's scale advice: ~0.33 christmas-tree, ~0.40 snow-pine / christmas-tree-b. Credit Kenney on the credits page.
- THE GAMEPLAY LOCK: winter is VIEW ONLY — course.js / logic.js / tuning.js / versions.js and everything the server replays untouched; winter only swaps WHICH MODEL is drawn + the ground / road look. Proven by a replay test (winter forced on / off → identical courses, hits, results; solo + daily + match) + the frozen v1 / v2 copies.
- THE SEASON CLOCK: one pure module from the game's own day (the 4 am Eastern turn) — solo = its GO's day, the daily = its day, a MATCH = the match start's day (every phone the same winter); never the phone's clock alone. LAB: &date=YYYY-MM-DD · &snow=none|light|heavy · &wet=1 (never the live game or a count).

## THE HIGH RISE DAILY (owner, Nov 21) — DAILY A builds the server + the run (ships HIDDEN); DAILY B the look
- A 5th daily, plug-and-play: its cartridge + ONE row in config.js#DAILIES (id 'highrise', order 5, measure 'floors', ticket 'highrise', hook 'One shot.', on: false) + its server half in api/_lib/dailies.js#SERVER_CARTS. NOT a rotation with JAYWALK.
- ONE SHOT: one attempt a day (no tries, no allDay). Same course for everyone — seeded by the day (dailySeed('highrise', day)); practice = solo endless, never the day's seed.
- Ends at THE MOTHERSHIP (floor 200, like a match). Ranking: floor → most perfects → the earlier tick. Score = FLOORS.
- The server REPLAYS every run with HIGH RISE's judge (api/_lib/highrise.js) — the phone's word never counts. A run keeps its own day.
- THE HELD RUN: a locked / hidden / refreshed / killed page RESUMES the run (never burns the one shot): from the last tap the SERVER has; the slab that was swinging restarts at its entry after a 3-2-1; nothing re-rolled. 3 HOLDS a run (THE DROP's 3 pauses pattern); after the 3rd, a hide ENDS the run at its last server tap (scored, counted). A run unfinished at the day's close is scored at its last server tap.
- DAILY POINTS from the one table (a capped floors curve, the JAYWALK / DROP shape), EVERYONE ON SCORES, DAILY BEST = most floors, THE ONE DAY LINE, the backup's classification.
- Look decisions for DAILY B (tickets, recolour, share card incl. THE BIG FIVE) are in claude/HIGHRISE-PLAN.md on the owner's side — DAILY B carries them.

## HIGH RISE DAILY B (owner, Nov 21) — THE SCREENS + GO LIVE (on top of DAILY A)
- THE RECOLOUR (TICKET_INK): HIGH RISE electric blue night #4fd6ff / day teal #007f9e · JAYWALK RED night #ff4058 / day #d01f35 (was orange) · COAST CLEAR alien green night #9cff7a / day #2e9a2a (was cyan) · THE DROP purple at night too #a77bff (day #6a3fd0 unchanged; was white at night) · THE PASSWORD unchanged. WHITE stays free for a future daily.
- TICKET_ART: HIGH RISE + JAYWALK use the GAME'S OWN MARK (core/marks.js) in its OWN colours (multi-colour, like THE DROP's prism); near-white tubes → navy by day on the cream paper. COAST CLEAR / THE PASSWORD / THE DROP art unchanged.
- HIGH RISE ticket: hook "One shot." · PLAY · before with a best: "DAILY BEST · 112 FLOORS" · mid-run (a held run): "FLOOR 47 · ONE SHOT" + RESUME · done: "84 FLOORS" / the place line + ADMITTED · a new best: the gold "NEW DAILY BEST".
- SHARE TODAY, HIGH RISE's section (the normal card, ≤ 4 finished): name white · big "84 FLOORS" · stat "ONE SHOT · 32 PERFECTS" · art = THE PLAYER'S TOWER: each floor's slab stacked bottom-up where it landed (shareOf w[] / x[]), ~124 units wide at full slab, filling the art box's height, perfect floors lit in HIGH RISE's ink (glow at night), the rest dim. HIGH RISE alone → its OWN card = THE POSTER (js/games/highrise/share.js, approved Nov 20) + a small "DAILY · ONE SHOT" tag.
- THE BIG FIVE (new rule): when 5 OR MORE dailies are FINISHED on SHARE TODAY → TEXT ONLY: each section = the NAME in its TICKET's ink (night / day, glow at night) · the big result · ONE stat line. NO art strips (no tiles, no searchlights, no board, no JAYWALK bars or time line, no tower) and NO divider lines between sections. Sizes in the 196-unit section box (scaled to fit, ≈ ×0.9 at 5): name 70 (centre y 24) · big 126 (y 106) · stat 46 (y 178); 16 units between sections; header (date + streak) and NEONSPEAKEASY.COM foot unchanged. Lines: THE PASSWORD "5 GUESSES" / "2:54" · COAST CLEAR "2:18" / "1 SPOTTED" · THE DROP "2:38.9" / "101 LINES" · JAYWALK "143 LANES" / "BEST OF 3" · HIGH RISE "84 FLOORS" / "ONE SHOT · 32 PERFECTS". A failed run shows its fail word as the big line (LOCKED OUT / CAUGHT). 4 or fewer finished = EXACTLY today's card (incl. J3's "TO 150 · 2:03").
- GOES LIVE BY ITSELF at the first 4 am after this deploy — no /admin step.
- The 5:00 daily cap + "a daily run doesn't raise YOUR BEST / earn cards" (DAILY A's calls 4 + 9): KEPT.
- (Nov 21, the owner's add-on to HIGH RISE DAILY B) JAYWALK — THE GRAVESTONES: in a JAYWALK match the red X where a rival fell STAYS for the rest of the round — bright red X + name for the first 1.5 s (as today), then a smaller, fainter X + name pinned to that spot until the match ends; it scrolls with the world; overlay only (no draw calls); solo has none; readable at 390 with up to 7 marks; never covers the lane in front of your own kid (a mark there fades).

## JAYWALK JT1 — SEASONS: ROOM FIRST · AUTUMN · SANTA HAT · FOOTPRINTS · NEW YEAR'S (approved Nov 22 — the owner)
- (Nov 22) JT1 — ROOM FIRST: JAYWALK's start-up line was 2,589 / 2,600 KB. J4's winter code moves into the SEASONAL PACK (loaded only in season or when the lab forces a date), freeing ~27 KB. Every seasonal layer from now on lives in the seasonal pack, never in the start bundle.
- (Nov 22) JT1 — AUTUMN (view only): ~Oct 20 → Nov 30, turning over its first week, full from ~Nov 1, handing over to WINTER on Dec 1. Trees → orange / red / gold (the existing trees recoloured in code), grass a little golden-olive, fallen leaves scattered on the grass, drifting leaves (the snowfall's particle system), and LEAF PILES on walkable grass cells that BURST when the kid hops into them (leaves fly outward ~0.5 s, never hiding the kid or a hazard) with sfx11 leaf-crunch.wav. Approved mockup: jw-autumn.png.
- (Nov 22) JT1 — THE SANTA HAT: every kid wears a small red Santa hat (white fur band + pom-pom) Dec 1 → Dec 31, PERCHED on top of the head so the player colour still frames it (approved mockup jw-santa-hat.png — the big version that covered the head was rejected).
- (Nov 22) JT1 — FOOTPRINTS: on snowy lanes (winter amount > 0) the kid leaves paired prints that fade behind them over a few seconds, plus a small snow puff on each landing (approved mockup jw-footprints.png). Night: lavender-shadow prints; day: blue-grey dents.
- (Nov 22) JT1 — NEW YEAR'S: on the game day Dec 31 fireworks burst over the SKYLINE (the backdrop — never over the lanes), strongest in the night look, a bigger finale in the last minutes before local midnight; sounds rotate sfx11 firework-pops.wav + sfx12 firework-crackle.wav + firework-volley.wav (distant, soft, with gaps, under the game's sounds, off when sound is off). Jan 1: every kid wears a striped PARTY HAT (same perched size as the Santa hat), light fireworks at night.
- All of it COSMETIC: no change to the course, collisions, timing, the proof or anything the server replays.
- (Nov 22) JT1 add-on — THE BLACKBIRD's SONIC-BOOM VAPOR CLOUD REMOVED: the shock / vapour cloud that swept the lanes as the jet passed (it covered them at the exact moment the burning trail is deadly) is gone. KEPT: the sonic-boom sound, the screen shake, the short white vapour trail behind the jet, the plasma trail, the runway lamps. Visual only (no course / timing / proof change).

## JAYWALK JT2 — TOUCH-UP: ROOM · THE MATCH FLAKE · THE FRIEND LINE · TAP TO START · CONTROLLER · THE BOARD's AVERAGE (approved Nov 22 — the owner)
- (Nov 22) JT2 — ROOM: JAYWALK's start-up line is 2,584 / 2,600 KB. Move long explanatory code comments out of JAYWALK's start-bundle modules into docs (the same pattern as the boot files — keep short one-line comments in code, the long write-ups in docs/jaywalk.md or a docs/games/jaywalk-notes.md). Behaviour unchanged.
- (Nov 22) JT2 — THE FRIEND LINE (THE NEXT FRIEND's record tape across a lane) was too bright: when it sits on a busy lane it blocks traffic / hides hazards. Now thinner + see-through, and it FADES as your kid gets close (full strength far ahead → gone by the time the kid is ~1 lane away). The "passed your friend" moment itself is unchanged.
- (Nov 22) JT2 — TAP TO START (solo + the daily): the run used to start the moment the game loaded. Now: the kid stands on the start line with "TAP TO START" (or HOP TO START); settings / sound / the look switch are reachable; the FIRST hop / tap (or controller A) starts the run and its clock. THE DAILY: the course behind is DIMMED + BLURRED until the tap (no free studying of the day's course without spending a try); the try, its clock, THE MOTHERSHIP's 5:00 and the time boards all run from the tap. MATCHES unchanged (the host's countdown). The proof stamp is requested AT THE TAP (the proof's "GO within 5 s" rule must hold however long someone waits on the start screen).
- (Nov 22) JT2 — CONTROLLER SUPPORT as a SHARED kit piece (js/games/kit/gamepad.js) any game plugs into with one line: Xbox / PlayStation / Switch Pro / Joy-Con / MFi (Backbone, Kishi) via the browser's Gamepad API. D-pad + left stick = 4-way hops (one hop per press, a deadzone, no auto-repeat), A / ✕ = start / confirm / PLAY AGAIN, B / ○ = back. Safari only exposes a controller after a button press → on the first press show a small "🎮 CONNECTED" line (~2 s, house style, no pill); a quiet note on disconnect. Touch always keeps working. JAYWALK wired now (run + its menus/end card); HIGH RISE and future games plug in later (not in this pass).
- (Nov 22) JT2 — THE BOARD's AVERAGE: each JAYWALK board row shows BEST · AVG (e.g. "296 · AVG 225") so you can tell a consistently strong player from one lucky run. AVG = the average lanes per COUNTED solo run over that player's LAST 14 PLAYING DAYS (the 14 most recent days they actually played — it never vanishes on a break); shown once ≥ 5 runs in those days, else a dash. Ranking stays by BEST. Your own AVG also shows on the run's end card beside your best. Server-written only (from the same server replay that writes the board).

## JAYWALK VARIETY A — THE LEAF PILE · THE TIERS · THE DAY LOOK · TIMES OF DAY · THE FOG CHECK (approved Nov 22 — the owner)
- (Nov 22) Variety A: the leaf-pile swap; tier 2 draw-call line raised to ~96 (tiers 1/0 stay 64, 60 fps per tier); the DAY look (contact shadows all tiers, sun shadows tier 2, warm grade + cool shadows stopping at the fog line, drifting cloud shadows, day car paint shine, grass stripes / variation + asphalt detail); FIVE TIMES OF DAY on the city's sun model (pink sunrise + dew, noon, golden, sunset, night); occasional overcast days by date; the fog readability check.
- Lights by time: sunrise = car head/tail lights at ~half strength (small, crisp, no long beams or big glow) + the neon switching OFF through the morning; noon + golden = no lights; sunset = neon + lights coming ON; night = as today.
- Dropped: car clear coat at night; the "growing fog"; a New Year's finale test.

## JAYWALK VARIETY B — B1 (THE VARIETY A FIXES · ROOM · TRAFFIC VARIETY) → B2 (approved Nov 22 — the owner)
- (Nov 22) Variety B is split: B1 (Variety A fixes · room · traffic variety) → B2 (area trees + planters · edge decoration · winter snowplows + salt trucks, before Dec 1).
- Variety A review: the day looks are premium. Fixes: the sun shadows pop in / out or lag; the snow must fall over the skyline too; the far haze over the top lanes starts too soon in the DAY looks (push it back, night unchanged); the snow-start SEAM is still there (the dark grey fog did not fix it → not the fog). All Variety A OPEN FOR BEN calls ACCEPTED.
- THE SEASONAL PACK is split into ONE PACK PER SEASON (autumn, winter; later spring + Halloween), each with its own 150 KB cap; a phone loads only the current season's pack.
- Variety models load PER AREA, ahead of the area, never in the start bundle.
- B1's hard lines: a VIEW only (course rules v1 + v2 frozen, traffic density / speeds / gaps, every vehicle's lane slot + LENGTH + hit box, the lane props, the replay + the proof unchanged); a new vehicle fills EXACTLY its slot's length and the end card names the vehicle drawn ("A SCHOOL BUS"); night cars keep today's look (no clear coat); THE WHITE FOG never thinned; tier 2 ≤ 96 draw calls, tiers 1 + 0 ≤ 64, a measured 60 fps median at every tier at 4× CPU; the start line 2,600 KB (no new model in the start bundle); everything reads at 390 unzoomed; FREE assets only (CC0 / CC BY), credited.
- B1's area sets (cosmetic — which model draws the rules' car / van / truck slots; plain cars stay the majority; more TYPES, never more vehicles): opening + DOWNTOWN taxis · city bus · police · SUV · sports sedan · the bendy bus (long) · delivery truck · THE DOCKS + THE FISH MARKET delivery · garbage · fuel tanker · forklift · the semi (long) · THE RAIL YARD dump truck · semi · garbage · THE BRIDGE semi · SUV · city bus · fuel tanker · THE CANAL + THE LIGHTHOUSE sedans · SUV · school bus (the box truck's slot) · ambulance · THE AIRFIELD airport tug · fuel tanker · fire truck · delivery. Emergency light bars flash + glow at night (unlit by day, no sirens); taxis unmistakable (deeper yellow, a checker band, a roof TAXI sign lit at night); a wider tasteful palette for plain cars.

## JAYWALK VARIETY B2 — THE B1 FIXES · AREA TREES + PLANTERS · EDGE DECORATION · WINTER SNOWPLOWS + SALT TRUCKS (approved Nov 22 — the owner)
- (Nov 22) B1 review: the seam, the skyline snow, the clearer day view and the shadows all CONFIRMED on the phone; all B1 OPEN FOR BEN calls ACCEPTED. New: WHITE VEHICLES BLOW OUT to solid white by day (windows + panels lost); taps maybe felt LESS RESPONSIVE (to measure).
- No vehicle sirens / horns (decided: they'd clash with HEAD TO HEAD's siren and become noise). The light bars carry it.
- B2 = the B1 fixes (white paint by day · tap latency while an area set loads · slimmer area downloads · the three timing flakes · ≥ 30 KB of start room) + AREA TREES / PLANTERS (each area its own mix in today's tree / planter cells — count, positions + blocked cells unchanged) + EDGE DECORATION (outside the playing field only, never reads as an obstacle, sparse) + WINTER SNOWPLOWS / SALT TRUCKS (Dec 1 → Mar 1, cosmetic, in place of some trucks; amber beacons flash + glow at night only; one shared spray particle).
- (Nov 23) B2 review: at THE DOCKS + THE FISH MARKET some EDGE crates become palms; THE BRIDGE stays as it is; the other B2 calls accepted.
- B2's hard lines: a VIEW only (course rules v1 + v2 frozen, traffic density / speeds / gaps, vehicle slots + lengths + hit boxes, the lane props' count + positions + blocked cells, the replay + the proof unchanged); a blocking tree / planter fills its ONE cell and reads as blocking; night cars keep today's look; THE WHITE FOG never thinned; tier 2 ≤ 96 draw calls, tiers 1 + 0 ≤ 64, a measured 60 fps median at every tier at 4× CPU; the start line 2,600 KB with NO new model in the start bundle (per-area loading or the season pack); everything reads at 390 unzoomed; FREE assets only (CC0 / CC BY), credited.

## JAYWALK SMOOTH — THE FRAME METER · STUTTER-AWARE TIERS · CHEAPER SUN SHADOWS · TIME-BOXED LOADING (approved Nov 23 — the owner)
- (Nov 23) SMOOTH pass: the owner feels small stutters since the Variety passes (mainly day). Judge smoothness by DROPPED / WORST frames on the real iPhone, never by the median alone. A phone frame meter (&hud=1) is the proof tool. If drops remain after this pass, the next step is a visual trade-off (cheaper or no sun shadows on phones that can't hold them): the owner's call, with numbers.

## JAYWALK SMOOTH 2 (Nov 23 2026 — the owner's iPhone measurements; the pass log: `docs/games/passes/jaywalk-smooth2.md`)
- (Nov 23) The felt lag = the AUTUMN layer's periodic stall (BIG frames ~6 / 10 s at autumn noon vs ~2 in summer), proven on the owner's iPhone with the &hud=1 meter. Not resolution, not sun shadows. Seasonal layers must never add BIG frames: their spawning / recycling / updates must make no garbage and no per-frame rebuilds. Winter is checked the same way before Dec 1.

## JAYWALK SMOOTH 3 + WINTER READY (Nov 23 2026 — the owner, after the Fable review; the pass log: `docs/games/passes/jaywalk-smooth3.md`)
- (Nov 23) Fable review: the day choppiness since Variety A is most likely the `mix-blend-mode: color` ::after layer over the skyline (css/jaywalk.css ~line 525) on every DAY look, even at opacity 0. It forces the whole stage (3D canvas included) into an extra compositor pass every frame (Chromium: 2 passes vs 1). Rule from now on: no blend-mode / filter / backdrop layer may sit over or group with the 3D canvas unless it is visibly doing something, and then isolated from the canvas.
- The day GPU diet (Fable #2) and the upload diet (#3) happen ONLY if the owner's meter still shows day worse than night after this pass.

## JAYWALK SMOOTH 4 — WARM START + THE MATCH-START TIMEOUT (Nov 23 2026 — the owner's iPhone numbers after SMOOTH 3; the pass log: `docs/games/passes/jaywalk-smooth4.md`)
- (Nov 23) SMOOTH 3 confirmed on the owner's iPhone: the blend layer was the day chop (noon BIG 6 → 2). New rule: ALL loading + warm-up (shader programs, area sets, season pack, buffers) happens while a still screen is up (TAP TO START, the match countdown / lobby), never spread over the first seconds of play.

## JAYWALK FINAL — GROK'S FIXES · THE FIRST-TAP FREEZE · THE LOAD SNAP · VEHICLE DIRECTIONS (Nov 24 2026 — the owner; the pass log: `docs/games/passes/jaywalk-final.md`)
- (Nov 24) SMOOTH 4 confirmed on the owner's iPhone: first-run drops back to normal (24–34). Left: one ~150–190 ms freeze right after a fast first tap (shader links finishing mid-play). Rule: if the first tap arrives before warm-up is done, hold the start on the still screen (≤ 0.5 s, the tap remembered), never freeze mid-hop.
- Grok code review (Nov 24) adopted: no uploads for empty kinds, fog early-out, the bloom split, a GL-call counter in --perf. Its &dpr / &suncast / &sunhz switches were declined; its three.min.js + immutable-cache boot wins went to the city chat (site-wide files).
- The game never shows the scene before its final look (season, time of day, weather) is applied.
- Every vehicle model faces its direction of travel (a test guards it).

## JAYWALK — LAST MILE (Nov 24 2026 — the owner; the pass log: `docs/games/passes/jaywalk-lastmile.md`)
- (Nov 24) LAST MILE, from Grok's front-to-back review (verified against the code). Adopted: the reused-start fix (host.js), tier switches only at quiet moments, the lighter match sync, the winter ground baked per lane, cheaper sun shadows (only if invisible), the GO + visibility guards, the crouch on touch. Declined: merging all props per area (big rebuild, modest gain), any DPR change (the owner's call stands).
- The Nov 24 7:40 pm inbox entry for THE CITY POLISH PASS (the reused start) was LOST in the inbox cut; it's built here as Group 0.

## HIGH RISE PAD + GO (owner, Nov 24)
- THE CONTROLLER in HIGH RISE (the shared kit, one wiring): A = the drop (= a tap; also TAP TO START + a held daily run's RESUME) · end cards: A = PLAY AGAIN / REMATCH, B = HOME / BACK TO THE ROOM (ui/final.js's marks) · B never acts mid-run · Start does NOTHING in HIGH RISE (no pause in solo / match; a daily hold is never spent by a button) · "🎮 CONNECTED" on the first press · lazy-loaded on the first gamepadconnected, never in the start bundle · metas.js CONTROLLER: true (the PLAY sheet's mark).
- EXACT PAD TIMING: a pad drop is stamped at the press's own time (the Gamepad's timestamp, mapped to the run clock), not the frame it was noticed — a pad player is never a frame behind touch; the tick the engine logs is the same one the server replays.
- THE SOLO GO: retries (the match's pattern, ~7 tries) over ~8–10 s instead of one 4 s wait; still no answer → the run says plainly it is NOT COUNTED (on screen during the run once it's known, and on the end card).
- THE BOUNCE: fixed already (CITY POLISH stall clock + JAYWALK LAST MILE reused start) — this pass only proves it for HIGH RISE + adds the INITIATE message.
- &dpr=2 + &stutter=1 on the test page only (lab); live defaults unchanged until Ben compares night + day on his iPhone.
- OPEN FOR BEN (HIGH RISE PAD + GO — the whole list: `docs/games/passes/highrise-pad-go.md`): (1) a REAL pad on your iPhone — `/highrise-play?fps=1`, the fps line ends `PAD −n ms` (exact timing on) or `PAD = FRAME` (this Safari's pad clock is not usable: a pad plays as before) · (2) the lab flags by night + day: `?fps=1&floor=80` against `&dpr=2` and `&dpr=2&stutter=1` · (3) calls to overrule: the pad wired in the stage (the test page + the daily get it), the podium's A / B count 600 ms after it shows, an unproven run spends its match's GO · (4) NEW, not built: a "CONNECTING…" word under TAP TO START while the GO is waited for (now up to 9 s with no line).

## FREEFALL — F1 (approved Nov 25)
- FREEFALL (game id `freefall`) = a new mini game: a glowing ball falls down a neon tower; the player drags left / right anywhere to spin the tower so the ball drops through the gaps. Score = floors passed. JAYWALK is the quality benchmark; HIGH RISE is the code template (its kit, proof, console fix, live lock, rule-set table, end-screen standard, test page, one-meta-row).
- THE TOWER: floors are rings of 12 slices round a central pillar: SAFE · GAP · RED. `buildFloor(seed, i)` is a pure function of (seed, floor index), in any order, phone or server. Each floor has a seeded twist (its rotation offset).
- THE ANGLE: the tower angle A is an integer 0…4095 (one turn). The ball sits at a fixed angle (the front). The slice under the ball = floor(((BALL − A − twist(floor)) mod 4096) × 12 / 4096) — integers only, no edge ambiguity.
- THE CONTROL: the tower follows the finger 1:1 (view). The rules get A per tick; A changes only at logged ticks (held between). MAX SPIN = the largest |ΔA| per tick (start ≈ 2.5 turns / s ≈ 171 per tick; never felt by a human); the phone clamps before logging; the judge refuses more ('spin'). FAIR INPUT: a move counts at the tick of its event time (pointer timeStamp → `logic.tickOf`, the nearest tick), so 60 Hz and 120 Hz phones are equal.
- THE BALL (event-driven, like HIGH RISE): the run is a sequence of LANDING TICKS. On a landing the slice under the ball at that tick decides: SAFE → bounce (a fixed BOUNCE ticks, then the next landing on the SAME floor) · GAP → fall to the next floor (a fixed FALL ticks to its landing) · RED → OUT (cause 'red'). The bounce height / rhythm and the fall speed NEVER change with depth — difficulty comes from the layout only.
- THE BLAZE: 3 floors fallen in a row without a bounce (the clean count) lights THE BLAZE. It stays lit until the ball lands on a solid slice: that slice SHATTERS (SAFE or RED alike), the floor counts as passed, the ball keeps falling, the blaze is spent and the clean count restarts at 0 (3 more clean floors relight it). A separate NO-BOUNCE run counter (gaps + shatters, reset only by a bounce) feeds the TERMINAL VELOCITY feat.
- THE LIGHTS GO OUT (stalling): a darkness falls down the shaft at a steady pace after a grace (start ≈ 1 floor / 2.5 s, grace ≈ 4 s; the sims tune it so a normal player never meets it). It is also never more than LEAD floors above the deepest floor the ball has reached (start LEAD = 6): when the ball reaches floor f the darkness moves down to at least f − LEAD. It only ever moves down. When it reaches the ball's floor → OUT (cause 'dark'). Pure + integer; the engine knows the exact tick.
- FAIR BY CONSTRUCTION (proved by tests over ≥ 2,000 seeds): every floor has ≥ 1 gap and ≥ 3 safe slices, red never more than 8 of 12 · floors 0–9 have NO red · red sits beside gaps only from floor 40 · in the early areas the slice straight below each gap (with the twist) is never red · THE FALL WINDOW: from any gap, a human-paced spin (≤ 1 turn / s after a 200 ms reaction) reaches a SAFE or GAP slice of the floor below before landing · difficulty ramps by layout only: 2-slice gaps → 1-slice gaps (a 1-slice gap still fits the ball), fewer gaps, more red, red hugging the gaps · OPTIONAL in F1, build only if the sims stay fair: MOVING RED from floor 120 (its slice a pure function of (floor, tick), a fixed slow rate, never crossing the slice under a gap during the fall window).
- THE AREAS (by floor, pure, for the views): 0 THE ROOFTOP · 40 THE OFFICES · 80 THE SPEAKEASY · 120 UNDER THE HARBOR · 160 THE DEEP · 200 THE BOTTOM · 200+ (solo) THE TRENCH, the deep's palettes cycled, harder each lap.
- THE MODES (`tuning.js` MODES — the rule-set table pattern, HIGH RISE's `rules.js`): solo = endless (a generous safety cap, e.g. 30:00) · match + daily = THE FINISH at THE BOTTOM (floor 200 = 'made') or the 3:00 cap ('cap'), whichever first. The daily mode exists in the engine + the judge but NOTHING turns it on (no DAILIES row, no ticket, no server daily path) — daily-ready only; its seed will come from the daily module's server-sealed day set, never from the date.
- THE RANKING: floors, then the earlier tick that floor was reached.
- THE FEATS (from the replay only): reachedHarbor (floor 120 = SPLASHDOWN) · terminal (15 floors in a row without a bounce = TERMINAL VELOCITY) · reachedBottom (floor 200 = ROCK BOTTOM).
- THE INPUT LOG: [{ t, a }] for the ticks where A changed only; packed (tick gaps + angle deltas, base 36, canonical: pack(unpack(s)) === s; an over-long string refused unread); the run node + proof chunks come in F4 (copy HIGH RISE's `proof.js` / the kit's proof-writer then).
- THE JUDGE `judgeRun({ seed, mode, log })` → { ok, floor, tick, end, cause, made, feats, … } | { ok:false, why } — mode REQUIRED, nothing throws, named refusals (mode · seed · log · entry · ticks not rising · spin · past the cap · too many entries …). The server half `api/_lib/freefall.js` = pure, imports the phone's modules, NOT an endpoint, NOT wired (the 8 functions stay 8).
- THE LAB: https://neonspeakeasy.com/freefall-lab — unlisted, NEVER counts, deleted at the go-live (as HIGH RISE's).
- Nothing is registered this pass: no GAMES entry, no config.js / meta / boot / cartridge change, no /api wiring, NO database.rules.json change (nothing to re-publish).

## FREEFALL — F2 (approved Nov 25)
- F1's OPEN items, decided: MAX SPIN unchanged (Ben's phone check: half a turn per full-width swipe feels right, a hard flick keeps up) · THE LANDING AFTER A SHATTER = option (b): the landing right after a SHATTER can never be an out — red there = a BOUNCE (the view: a red flash + the slice cracks; the rules: a bounce, the clean count resets as for any bounce) · THE TRENCH (solo, floors 200+ only) gets MOVING RED (its slice a pure function of (floor, tick), a fixed slow rate, never crossing the slice under a gap during the fall window) so solo keeps getting harder; floors 0–199 stay EXACTLY as F1 tuned them (matches + the daily unchanged) · the 2:05 expert = fine · the 4–8 KB log = F4 chunks it · SOLO PAUSES ON HIDE: copy HIGH RISE's HOLD (a logged event the judge replays) — hiding / locking the phone holds the run; back = a 3·2·1, then on; a match does NOT hold (HIGH RISE's match rule, F4) · F1's named calls stand.
- THE TEST PAGE https://neonspeakeasy.com/freefall-play — unlisted (noindex, linked from nowhere), not owner-only: Ben + his brother can play it; NOTHING counts there until go-live (no XP / streak / bests / boards / server writes); YOUR BEST there = this phone's local best only.
- FREEFALL's colours: ULTRAVIOLET (#9b5cff / #c35bff / #6a6bff) + LIME (#b8ff3b), mint (#5dffc0) as a touch — no other game uses them; the in-game night palette = Ben's mockup (pink → violet → blue floors, the pink glow from below); RED = hsl(352) for danger ONLY, nothing else red anywhere.
- THE OPENING = the live scene, no separate menu page: the rooftop at night (JAYWALK's night skyline painting behind), the camera high over the tower top, the ball resting on floor 0, the logo FREE / FALL stacked in neon tubes (FALL slipped a step down-right, a blazing ball dropping past it), "FALL AS DEEP AS YOU CAN", YOUR BEST at the top, at the foot a thumb-sweep hint + DRAG TO SPIN + "THE ROOFTOP · FLOOR 0". The FIRST DRAG starts the run: the logo + hint fade, the camera sweeps down to the play camera.
- THE END SCREEN = JAYWALK's standard (header, cause, big number, YOUR BEST, the slim-card table slot, the universal footer PLAY AGAIN · SHARE | CITY — SHARE may be a placeholder until F4), the header + cause in coloured neon (FREEFALL's ultraviolet / lime + its accent), no pink flash. No pills anywhere.
- THE LOOK REFERENCES (Downloads, read only): the owner's mockup `Downloads\NEON\freefall\ff-night.png` (the colours — the starting point) · the 3D prototype renders `ff-proto-night-1-opening.png` (THE OPENING) · `ff-proto-night-2-blaze-match.png` (THE BLAZE through a red floor; its x-ray ghosts are F4's) · `ff-proto-night-3-speakeasy.png` (THE SPEAKEASY with its wall). The pass: `docs/games/passes/freefall-f2.md`.

## FREEFALL — F3 (approved Nov 26)
- F3 SPLIT (Nov 26): F3 = F2's open calls + THE OPENING (title-05) + THE GLINT + area floor palettes + THE DAY LOOK + THE ARRIVAL BANNERS. F3B = THE BREAKTHROUGHS (skylight 40, splashdown 120, THE BOTTOM 200) + their assets + sounds + THE BOTTOM's finish.
- F2's OPEN FOR BEN, answered: (3) SLOPPY at 62 floors = ACCEPTED, no retune. (4) THE HOLD = EXACT RESUME: the engine freezes the whole state at the hold tick (the ball's flight phase + height, the tower angle) and resumes it unchanged; no input counts during PAUSED or the 3 · 2 · 1 (the tower is held at the hold angle; the first move after GO counts). A hold can never cancel or restart a landing. Still 3 a solo run; a match never holds. (5) THE TRENCH: unchanged. (6) COLOURS → see ACCENT below. (7) THE BALL unlit gets the pink-white rim + a small white centre dot (the white-hot core + glow stay). (8) THE FIRE: the flame column ~2× longer + a little wider; the big number stays fully readable on top of it. (9) the sound mix: no changes. (10) every named call: accepted.
- FREEFALL's ACCENT = title-05's colours: the end header FREE = hot pink #ff4fa8, FALL = electric teal #27e0e6; PLAY AGAIN = teal; the cause = teal (never red). Replaces F2's ultraviolet / lime everywhere they were the game's accent.
- AREA FLOOR PALETTES = DEPTH-RELATIVE (replaces F2's one-screen gradient): ROOFTOP hot pink + magenta · OFFICES electric violet → blue · SPEAKEASY deep rose + plum with warm brass rims · UNDER THE HARBOR teal + aqua · THE DEEP dark indigo with glowing ultraviolet rims · THE TRENCH = THE DEEP's, cycled. Blended over ~3 floors at each border, so the next area's colour shows in the floors below as you approach it. RED stays the only red (no palette within ~25° of hue 352). DAY = frosted glass tinted in each area's colour.
- THE OPENING (title-05, Ben's pick): Grok's lettering (`title-05-lettering.png`) + tagline (`title-05-tagline.png`) as an HTML / CSS overlay over the LIVE tower. Lettering centred in the top ~35 %, ~85 % of the width (≈ 330 pt at 390); tagline just under it; YOUR BEST at the top as now; the thumb-sweep hint + DRAG TO SPIN at the foot. The F2 tube sign FREE / FALL + the dropping ball are REMOVED. Day: the tagline gets a deeper dark shadow (white caps on a pale sky). Grok-made, no credit needed.
- THE GLINT: a soft diagonal band of light sweeps the lettering LEFT → RIGHT (~0.8 s, eased), masked to the lettering's alpha only; a tiny 4-point star twinkles on the last letter as it leaves. Plays as the title fades in, then every ~7 s while the opening waits; stops on the first drag; reduced-motion = one sweep only. NIGHT = pink-white neon glare, DAY = clean white sun glint. CSS mask (or one shader quad), no per-frame canvas work.
- THE DAY LOOK (all five areas + THE TRENCH): the shared DAY / NIGHT switch from the match kit (AUTO / DAY / NIGHT; solo = AUTO by the phone's clock, as HIGH RISE) + `?look=day|night` on the test page. Targets: `Downloads\NEON\freefall\ff-day.png` + `freefall-mocks-day.jpg`. Floors = frosted white / ice glass tinted in the area's palette, cyan-white seams, a brushed-steel pillar; RED = hsl(352) + the same chevrons + pulse; the ball by day = pink (#ff50aa glow) with the white rim + dot; the big number pink #ff3fa8 with a soft dark outline; THE BLAZE's fire unchanged. ROOFTOP = bright sky, sun + soft clouds (JAYWALK's day skyline) · OFFICES = sunlit glass, blinds, daylight blue · SPEAKEASY = brick, brass + amber lamps, hazy · UNDER THE HARBOR = the water gradient #7fe3ea → #2bb5c9 → #0b6b8f → #063a5c, moving sun rays, animated caustics in the shader, rising bubbles · THE DEEP = deep blue, a sunken wreck's warm lamps, drifting particles. THE DARKNESS by day: THE STORM CLOUD on the rooftop, THE MURK under the water (the same rule + timing).
- THE ARRIVAL BANNERS: on reaching each area (40 / 80 / 120 / 160 / 200+ lap) "THE SPEAKEASY" big + "FLOOR 80" under it. Night = a dark band with thin pink rules; day = a frosted pale band with navy words. ~1.6 s in / out, never over the ball or the big number; JAYWALK's area-arrive sound. Baked text.
- THE MARK (for F5, not built now): B · THROUGH THE FLOOR — in `js/core/marks.js` style (w 6): a white-hot ball tube `M39 61 A11 11 0 1 1 61 61 A11 11 0 1 1 39 61` #fff0e0 · pink outer flame `M39 56 C32 46 34 36 40 28 C42 35 44 37 47 34 C46 23 51 14 58 6 C57 18 64 24 64 35 C67 32 68 28 68 24 C74 35 72 48 61 56` #ff3fb0 · orange inner flame `M44 51 C42 44 45 39 48 34 C50 38 52 40 54 37 C56 42 57 47 56 51` #ff8c1a · a violet floor with a gap `M6 90 H34 M66 90 H94` #c35bff. F5's tweaks: ~15 % bigger in its box + a thin yellow-white core flame inside the orange.
- The pass: `docs/games/passes/freefall-f3.md`.

## FREEFALL — F3B (approved Nov 26)
- F3's OPEN FOR BEN, answered (Ben, Nov 26): (3) THE PRESSURE: Ben tested it and LOVES F3's darkness (timing + the rumble) — floors 0–99 stay EXACTLY as built (pace 120, lead 3 = 6 s stopped); it EASES WITH DEPTH (below). JAYWALK's stopwatch tick NOT used. (4) DAY COLOURS: changes below; the rest stay. (5) THE BANNER moves UNDER THE BIG NUMBER (it must never cover a floor below the ball). (6) PAUSED: a dark, blurred cover over the tower while held (the countdown + PAUSES LEFT stay readable on it). (7) THE DAY FIRE: fine as is. (8) THE DEEP's night wall repeating twice: fine. (9) TWO SONGS: Ben checks on his iPhone; F3B runs the room-lobby case in a browser. (10) every named call: accepted.
- THE DARKNESS EASES WITH DEPTH: the stall budget follows the layout's difficulty — floors 0–99 unchanged (6 s), easing linearly over floors 100–160, 8 s from floor 160 on (THE DEEP + THE TRENCH; e.g. pace 120 → 160 with lead 3). A pure function of the floor in tuning.js; the judge replays it; REPLAY = LIVE; nothing recorded → no rule-set row.
- THE SPEAKEASY = BRASS GOLD IN BOTH LOOKS (F3's rose sat close to red, night AND day): night = warm neon gold faces + brighter gold rims; day = champagne gold (faces ≈ #f0d590, rims ≈ #e0a83a). On gold floors YOUR BEST's gold tape turns WHITE with a dark edge (both looks).
- DAY HARBOR floors = PEARL / ICE-WHITE frosted glass with a faint aqua tint (~15 % saturation) + BRIGHT CYAN rims (the ff-day.png mock) — contrast by lightness against the teal water; the water's caustic ripples stay ON THE WATER, only a faint shimmer on the slices. DAY OFFICES floors = a lighter, whiter periwinkle with brighter rims (they sat close to the blue glass wall).
- THE COLOUR RULE, tightened: every DAY palette ≥ 60° of hue from red (352) and RED is always the darkest / most saturated thing on a day floor; at night no palette within 25° of red (unchanged). A check shot of each area's floor beside a red slice, day + night + greyscale, is part of the look review.
- THE ROOF BELOW (Ben: "the title screen and the first 40 floors are what most people see — they can't be the weak spot"): the building's own roof seen from high above, straight below the tower — Grok's `ff-roof-below-night.png` / `-day.png` (2048², top-down, the skylight + the pillar at ≈ x 50.5 %, y 47–49 %; no red; Grok-made, no credit). A ground plane under the tower, the skylight centred on the tower axis, RISING toward you floor by floor 0 → 39 (you SEE yourself falling), meeting FREEFALL's rooftop panorama at the horizon with the city between and only a light distance haze — NO fog wash anywhere on the title screen or floors 0–39. The roof stops rising before it is close enough to look soft (the painting was made at 1024 + enlarged); the 3D skylight glass on top stays sharp. The title screen shows the same roof + city far below the logo.
- THE BREAKTHROUGHS (view only — the rules never change, the clock never stops, no slow motion; each phone plays its own as it reaches the floor; a ghost passing one = a small echo only):
  - THE SKYLIGHT (floor 40, rooftop → offices): the roof's OWN skylight (the painting's panes + frame, built in 3D on top of it). The ball hits it: cracks race out from the impact (drawn in CODE along the lines the pane will break on — glass-cracks.png only a fallback), then the pane FRACTURES into real 3D shards (env-reflection glass, fresnel edges, glints) tumbling down with you; a white flash on the rim lights, a camera kick, the office lights come on below. NIGHT: the frame is outlined in neon tubes; the hit SHORTS them — a shower of sparks (white-blue + orange), the tubes flicker out in a cascade round the frame, the shards catch the pink / violet neon, the office lights flicker on floor by floor. Sound: skylight.mp3.
  - THE SPLASHDOWN (floor 120, speakeasy → under the harbor): the last speakeasy floors over a dark water surface (a real normal-mapped water plane reflecting the speakeasy's light). The ball plunges in: a splash crown (sprite particles), a ring wave, a burst of bubbles, the camera dips under the surface line, the mix goes muffled (a low-pass ~1.5 s), then the light shafts fade in. NIGHT: the water mirrors the neon (rippling streaks), the splash lit from above, under the surface glowing CYAN PLANKTON swirl in the ball's wake (no sparks). Sound: splashdown.mp3.
  - THE BOTTOM (floor 200): a real seabed (the sand texture + rocks) rises into view; the impact = a shockwave ring of sand + light, a dust cloud, the gold "YOU HIT THE BOTTOM". NIGHT: glowing sediment + the ring of light, then a FIREWORK-STYLE burst of gold + cyan glowing particles + fireworks.mp3 played softly right after bottom.mp3 (night finishes only). SOLO: after the moment the seabed CRACKS OPEN and the run falls on into THE TRENCH (endless, as now). MATCH / DAILY: THE BOTTOM is their finish (MADE IT) — F3B builds the moment + a clean hook for the finish; F4 wires the match.
  - Every spark / particle = GPU particles with a FIXED budget; the tiers trim counts, never the look's shape. THE CHANDELIER (floor 80) is SKIPPED.
- The pass: `docs/games/passes/freefall-f3b.md`.

## FREEFALL — F4A (approved Nov 26)
- **F4 SPLIT (Nov 26):** F4A = the F3B fixes + THE HIDDEN CARTRIDGE + THE PROOF + THE JUDGE on the server + THE SWITCH (OFF) + THE BOARD (+ AVG) + THE CARDS. F4B = THE MATCH + THE END SCREEN (the logo header) + SHARE + the run card. Then F5 (polish), the review, the fix pass, go-live.
- **F3B's OPEN FOR BEN, answered (Ben, Nov 26):** (3) the SOLO seabed keeps its TRENCH SHELF (no rule). (4) the speakeasy's day gold = the one exception to the 60° rule. (5) the soft roof at 36–39 by day → F5 (a fine concrete-grain detail fading in up close; Grok can't paint above 1024). (6) breakthrough sounds replacing the arrival jingle: fine. (7) night harbor light shafts: fine. (8) THE DARKNESS: timing + sound untouched; FIX ONLY: the day step-3 pale stripe through the big number, the warning plate covering the top of the ball, the faint day BLAZE! (F4A's Group 0). Night steps 2 / 3 alike: fine. (9) a DAY finish celebration → F5 (a shimmering bubble burst + sun rays + the same muffled fireworks.mp3). (10)–(13): accepted.
- **THE END SCREEN's HEADER = THE LOGO (for F4B):** title-05's lettering (the opening's WebP) at ~55–60 % of the card's width, the mode (SOLO / MATCH / DAILY) as a small teal caps line under it; the share card uses the logo too.
- **THE AVERAGE (Ben — "like JAYWALK, in all the same spots"):** freefall-solo gets JT2's avg { days: 14, min: 5 } (counted SOLO runs, the last 14 played days, shown from 5 runs; ranking stays BEST).
- **THE DAILY (for later, the dailies chat):** three tries all day, the best counts; a daily try never HOLDS.
- **F4A's Group 0 — THE F3B FIXES (Ben's phone + the review of F3B's shots):** THE HAZE AFTER A BREAKTHROUGH (by day the floors 1–3 floors past the splashdown ~20 % less colourful + brighter; a smaller lift after the skylight; the breakthroughs' flash / bloom / underwater murk fade too slowly over the FLOORS → they clear within ~0.3–0.5 s and never wash the floors: full colour + contrast from the frame after the hit, any lingering haze on the backdrop only; a test measures the floors' colour 0.5 s + 1 s after each breakthrough against a normal floor of that area, both looks) · THE SOLO "YOU HIT THE BOTTOM" band: faint grey by night, near-invisible by day → the same readable gold band the match finish has · THE DARKNESS (look only — timing, steps + rumble untouched): no pale stripe through the big number by day; the warning plate never covers the ball at the top of its bounce; the day BLAZE! call readable on the flame (a dark outline / backing like the other day calls).
- **The cartridge (F4A):** registered HIDDEN (`preview`, never `playable`) — the owner's phone only, solo; the proof node `rooms/{CODE}/ff/{matchId}/{uid}` = { go, c/{i} { s, at }, e, k } on the kit's proof-writer (THE INPUT LOG = changed ticks only, packed, chunked ~200–250 ms; THE HOLDs as logged events the judge replays — solo only); a run whose proof can't be written plays UNPROVEN (NOT COUNTED — no line to the board); FREEFALL counted ONLY from the server's replay (the 8 functions stay 8); THE SWITCH built OFF (as HIGH RISE's); the feats from the server's replay alone (reachedHarbor 120 · terminal 15 · reachedBottom 200).
- **THE CARDS (F4A, hidden catalog):** SPLASHDOWN (rare — reach UNDER THE HARBOR, floor 120, in one counted run: `splashdown.png`) · TERMINAL VELOCITY (epic — 15 floors in a row without a bounce, blazes included: `terminal-velocity-v1.png`, the ORANGE fire one) · ROCK BOTTOM (legendary — reach THE BOTTOM, floor 200, solo or match: `rock-bottom.png`). The -b files unused.
- The pass: `docs/games/passes/freefall-f4a.md`.

## FREEFALL — F4B (approved Nov 26)
- **F4A's OPEN FOR BEN, answered (Ben, Nov 26):** the rules RE-PUBLISHED (XP / WOULD COUNT working on his iPhone) · the 3 cards APPROVED in THE LAB (231–236) · (4a) a perfect script = ACCEPTED for now (the same as the other games) · (4b) the late 8 s before a pause = CLOSED: a pause is granted only after the moves before it are sent + stamped (PAUSED shows ~0.3 s later; nothing arrives late) · (5) the 0.42 s spin-up hiding the server-tower swap = KEPT · (6) the named calls = accepted.
- **THE SKYLIGHT's FRAME BAR (Ben's iPhone, night, floor 40):** after the pane shatters the grey steel frame bar stays across the screen at the ball's height + a dark bar at the top, BLOCKING the tiles → once the pane breaks, NOTHING of the skylight / roof sits between the camera and the floors (the frame breaks + falls away with the shards, or fades out within ~0.25 s).
- **THE WATER SURFACE above the splashdown** (night "needs a lot of work", day "a little off") → F5's FIRST item (not this pass).
- **THE END SCREEN (Ben approved Claude's mock, with one change):** the HEADER = THE LOGO — title-05's lettering (the opening's WebP, alpha) centred at the top, ~55–60 % of the card's width (≈ 210–230 pt at 390 — never smaller, the script must read), the mode (SOLO / MATCH; DAILY later) as a small teal caps line under it; then the cause line (teal), the big number + FLOORS, "YOUR BEST n · AVG n" (a NEW BEST puts the AVG on its own line), the run's stats line, YOUR TABLE slim cards (faces well to the RIGHT); the FOOTER = the site's UNIVERSAL end-screen footer EXACTLY as the other games use it — PLAY AGAIN · HOME · SHARE, the same icons + layout (NOT "SHARE | CITY"); the dimmed game scene stays behind it; no pink flash; the sideways + desktop layouts scale it. Any "FREE FALL" spelling anywhere = FREEFALL (one word).
- **THE SHARE CARD (Ben approved Claude's mock):** 1080 × 1350 — the logo (≈ 580 px wide) at the top + the SOLO / MATCH (+ place, e.g. "MATCH · 2ND OF 4") line in teal; THE HERO FRAME = the REAL end frame (984 × 792 at 48, 348 — HIGH RISE S5's box + SHOT_AT capture, one teal neon edge) with the cause in a dark tab top-left (HIT THE RED · THE LIGHTS WENT OUT · YOU HIT THE BOTTOM — the finish = gold: edge, tab, number); inside the frame's foot the big glowing FLOORS number (white-hot, cyan glow; Chakra Petch numerals) with FLOORS under it, the deepest AREA reached beside it (lavender) + the BLAZES count in fire orange, a darker fade behind them so they always read; the player's name under the frame; and NEONSPEAKEASY.COM PROMINENT at the foot — big (~52 px at 1080), bold, white with a pink neon glow, plain text (NO pill / capsule). Everything must read at 360 px wide.
- **THE MATCH (F4B — 2–8; the owner-only cartridge; HIGH RISE's match starter: only the host starts, 2 minimum, late joiners watch until REMATCH):** THE FIRST GO picks the seed, tick 0 for all (JAYWALK's exact start); the 0.42 s spin-up as solo. One life, NO holds (a hidden page runs on). THE FINISH: THE BOTTOM (floor 200, MADE IT — F3B's finish hook + moment) or a 3:00 cap, whichever first. Deepest wins, then the earlier tick. Each player's proof in their own `ff` node; the host's podium + the server count the match only from the judge's replays. OUT = the cause, Call the Winner (`k`), then WATCH THE LEADER (tap = next player), as JAYWALK. One round, then REMATCH.
- **THE GHOSTS:** placed at world angle (ballAngle − Ap) + Amine on their real floor (the same slice, turning with MY tower) · STEPPED conf → run like JAYWALK's (their angle held, their ball bouncing / falling by the rules; a late chunk = a quick catch-up arc, never a teleport; out only once confirmed by their `e`) · see-through balls in the player's colour + a NAME tag always on top, offset away from my ball · X-RAY: a ghost hidden by floors / the pillar is still drawn as a soft outline + faint fill on top · ghosts within ~1 floor of me fade to an outline with no tag · DAY contrast: a dark rim on each ghost + its tag (it must read on pearl / gold / lavender floors and the water) · never colliding. A rival at a breakthrough = a small echo only.
- **THE DEPTH RAIL:** a thin glowing rail at the right edge, everyone's dot by depth (mine larger, out = a crossed dot, THE BOTTOM marked at the foot) — matches HIGH RISE's altimeter. EDGE MARKERS: a ghost > ~5 floors away = a small edge marker "MIA ↓12" / "↑3".
- **THE QUALITY BAR:** iPhone upright first, readable at real size unzoomed; full 3× on balls, tags, text; a MEASURED 60 fps with 8 ghosts at every tier, 1× + 4× CPU, both looks; zero garbage in the frame functions; REPLAY = LIVE; floors 0–199 bit-identical; the 2,000-seed sims unchanged. FREEFALL stays HIDDEN; the counting SWITCH stays OFF (WOULD COUNT lines only).
- The pass: `docs/games/passes/freefall-f4b.md`.

## FREEFALL — F5A (approved Nov 26)
- **F5 SPLIT (Nov 26):** F5A = the look polish (Fable) · F5B = the fixes + UX + HOW TO PLAY + the mix (Opus) · then the review (Opus, + Grok's review cross-checked), the fix pass (Opus), go-live (Opus).
- **F4B's OPEN FOR BEN, answered (Ben, Nov 26):** the end screen GOOD (+ the AVG → F5B) · the 7-bot match + a REAL match with his brother GOOD · the pause on a real iPhone WORKS · TIES for first → F5B: who reached their final floor first, then more blazes, then a draw · the MATCH end screen gets the big number + YOUR BEST · AVG (F5B) · a run ending inside a dropped-signal burst = ACCEPTED · HIGH RISE's GO hole = the HIGH RISE chat's · rival OUT sound + callout + LAST ONE STANDING (F5B) · the podium SCROLLS (F5B).
- **THE PAUSE IN DAILIES (Ben, Nov 26):** ALLOWED in the daily in FREEFALL, JAYWALK + HIGH RISE, with the full safeguards (exact resume, the dark cover, no input while held or in the 3·2·1, the 2 s server stamp, 3 a run); never in multiplayer. REPLACES the old "a daily try never HOLDS" (the daily itself is built later).
- **THE WATER TARGET (Ben approved Claude's paint-overs of his iPhone screenshots at floor 119):** `C:\Users\benja\Downloads\NEON\freefall\ff-water-target-night.png` + `ff-water-target-day.png` — the WATER only is the target (ignore the rough edges round the tower; that's the paint-over, not the game). NIGHT: deep TEAL-NAVY water (not near-black purple), a soft fresnel lift toward the far edge; the reflection = the speakeasy's lights as long BROKEN VERTICAL STREAKS fading with distance (amber lamps, pink / violet neon strips), NOT a mirrored copy of the gold tower (the gold floors mirrored in dark water = the BROWN blob); the ball = a soft pink-white glow streak; LARGER, SMOOTHER, SLOWER ripples; small pink / cyan glints only, NO white blotches; a few glowing cyan plankton specks. DAY: video-game water — bright TURQUOISE (not grey-blue), sun sparkles near the far edge, a soft foam line at the wall + round the pillar, the ball's soft pink glow under the tower; NO clipped white rim; the same tower-reflection fix; ripple lines THINNER + FEWER than the target picture, animated. Under the water = good, left alone.
- **THE FINISH + THE DAY CELEBRATION (THE BOTTOM, floor 200):** premium at phone size — the sand reads as sand, the rocks as rocks, the dust soft. NIGHT keeps its fireworks; DAY gets its own: a shimmering burst of bubbles + sun rays from above + the same muffled fireworks.mp3. GPU particles, a fixed budget.
- **THE ROOF GRAIN:** floors 36–39 by day look soft (the roof painting is 1024 enlarged) → a fine concrete-grain detail texture fading in as the roof gets close.
- **THE SHARE CARD's HERO FRAME tells the story** (Ben's real SHARE to Messages read as noise: captured AFTER the crash — no ball, a white hit-flash slice, random spark streaks): capture a beat BEFORE the end (~150–250 ms) — the BALL clearly visible, centred, just above the RED slice it's about to land on, that slice glowing; 2–3 floors of context (zoomed out a little); no hit flash, no spark streaks. THE LIGHTS WENT OUT = the ball with the dark edge closing above it; YOU HIT THE BOTTOM = the ball touching the seabed with the gold ring, bloom kept LOW (the night gold card was a white blob). Match cards the same.
- **THE NEON MARK = B · THROUGH THE FLOOR (Ben, Nov 26):** `js/core/marks.js` style (w 6), drawn ~15 % bigger in its box than this sketch + a thin YELLOW-WHITE core flame inside the orange: ball 'M39 61 A11 11 0 1 1 61 61 A11 11 0 1 1 39 61' #fff0e0 · pink outer flame 'M39 56 C32 46 34 36 40 28 C42 35 44 37 47 34 C46 23 51 14 58 6 C57 18 64 24 64 35 C67 32 68 28 68 24 C74 35 72 48 61 56' #ff3fb0 · orange inner flame 'M44 51 C42 44 45 39 48 34 C50 38 52 40 54 37 C56 42 57 47 56 51' #ff8c1a · violet floor with a gap 'M6 90 H34 M66 90 H94' #c35bff (scaled + the core flame added so it reads at the 36 pt list size). Replaces the placeholder in the game list / tile. The CITY's sign for FREEFALL = the city chat at go-live (a note in the inbox).
- **THE BILLBOARD = A · THE LOGO (Ben, Nov 26):** the title-05 lettering big on the left over the NIGHT rooftop city (FREEFALL's own panorama), the burning tower on the right fading into the city, a dark foot band (~25 % of the height) with a pink neon line along its top + "OPEN NOW" in big white heavy letters (HIGH RISE's B1 formula, 848 : 448). Built from a STAGED shot of the finished game like HIGH RISE's poster.js → `assets/city/freefall/billboard.webp` + the readability proof vs JAYWALK's OPEN NOW poster. The CITY chat installs it at go-live (not F5A).
- **THE QUALITY BAR:** iPhone upright first, readable at real size unzoomed; JAYWALK / HIGH RISE-premium; a MEASURED 60 fps at every tier at 1× + 4× CPU in both looks INCLUDING the new water + the finish; zero garbage in the frame functions. LOOK ONLY — no rules / proof / scoring change. FREEFALL stays HIDDEN; the counting SWITCH stays OFF.
- **THE ADD-ON — THE DAY OFFICES FOG (Ben's iPhone + Claude's check of F3B's shots, Nov 26):** by DAY in THE OFFICES (floors 40–79) the depth fog / haze starts far too high (the floors wash into pale blue from about the 3rd floor below the ball, ~40 % down the screen; the day speakeasy + harbor fade from ~60–70 %, the night offices are fine) → the day offices' fog starts at the SAME depth as the other areas, its colour a slightly deeper blue (not the floors' own pale periwinkle). Check: `?look=day&floor=48` beside `&floor=90` and `&floor=130` at 390×844 @3.
- The pass: `docs/games/passes/freefall-f5a.md`.

## FREEFALL — F5B (approved Nov 27)
- **SHARE = THE PICTURE ONLY (as JAYWALK):** the card is rendered + ready when the end screen appears; the tap calls `navigator.share({ files: [png] })` straight away; no text / title / url ever; on iPhone no text fallback (files can't be shared → the picture is shown to save).
- **THE ARRIVAL BANNERS:** every area banner copies the UNDER THE HARBOR banner (floor 120) exactly — its position, size and timing (Ben: "perfect, out of the way, up long enough to read, not too long").
- **THE MARK:** the floor line moves up so the ball drops THROUGH the gap (Ben's B · THROUGH THE FLOOR — the reviewer read it as "a flame on a ring over an underline").
- **FLOORS 40 + 120 CARRY NO RED** (the skylight / the water hide them = blind landings). A layout rule; nothing counts yet (THE SWITCH is off), so no new rule-set row — the judge, the replay and the sims follow it.
- **THE WATER SWAP (Ben, Nov 27):** NIGHT ABOVE = keep · DAY UNDER = keep, untouched · NIGHT UNDER → DAY UNDER's look in night colours (rising bubbles + the swirly caustic light lines, cyan / violet glow on the dark teal, the plankton kept) · DAY ABOVE → a deeper OCEAN BLUE, reflections done the way NIGHT ABOVE does them (the speakeasy's warm lamps + brick as broken vertical streaks) + sun glints + small white foam crests / sparkles on the ripples (no big ocean whitecaps — a closed shaft); the pearl floors stay clearly readable on it.
- **THE END SCREENS — FINAL SHAPE,** built ONCE as a SHARED block with a per-game opt-in (FREEFALL the only game on): the board's TOP 3 (THE WORLD by default, a FRIENDS tick for YOUR TABLE — one remembered setting for every game), BEST + AVG, "YOU · 12TH · 88 FLOORS" under them when you're not in the top 3; the MATCH's TOP 3 the same way; no WOULD COUNT line; NO SCROLLING at 375 × 667 · 390 × 844 · 430 × 932.
- **"0 BLAZES" never shows · ONE wording for the floor-200 ending: "YOU HIT THE BOTTOM"** everywhere.
- **F5 SPLIT:** F5C (Opus) = the tie-break, the edge markers, the rival OUT sound + callout, LAST ONE STANDING, HOW TO PLAY, the mix + the credits.
- The pass: `docs/games/passes/freefall-f5b.md`.

## FREEFALL — F5C (approved Nov 27)
- **THE BLOCK's HEADER (shared, every game):** no "THE WORLD" heading — only the tick "☐ FRIENDS ONLY" (unticked = everyone; the same remembered setting; "no friends yet" unchanged). Ben, Nov 27. A match keeps its "THIS MATCH" heading.
- **THE END SCREEN's LOGO ALWAYS SHOWS** (it may shrink, never disappear) on every solo + match end screen at 375 × 667 · 390 × 844 · 430 × 932, both looks; still no scrolling. **YOUR BEST line = "YOUR BEST n · AVG n"** (a dash under 5 runs); a NEW BEST = its own celebrated line ("NEW BEST · n"), the AVG under it.
- **THE SHARE CARD ALWAYS SHOWS THE PLAYER's NAME** (the test page's too); "A PLAYER" only when there truly is none.
- **THE WATER, the last code try (Ben, Nov 27):** NIGHT UNDER's caustic lines + bubbles as clearly visible as DAY UNDER's (night colours, plankton kept); DAY ABOVE = amber / brass streaks under each wall lamp (NIGHT ABOVE's way), fewer small glints that move on the ripple crests, the far edge soft, a saturated ocean blue deepest at the bottom. If DAY ABOVE still isn't premium after F5C, the next step is a sourced CC0 stylised water texture via Grok (not more code).
- **THE MARK by day:** a deeper pink / orange outline on the ball (the design otherwise unchanged); within the boot budget.
- **THE TIE-BREAK:** equal floors → who reached that final floor FIRST (its tick) → more blazes → a draw (a shared place).
- **RIVAL OUT:** another player's out → JAYWALK's out-drop sound (referenced) + "MIA IS OUT" in their colour, ~1.5 s, out of the way; two at once → queued (max 2 lines); never for your own out.
- **LAST ONE STANDING:** 3+ players, you're the last alive → once a match, JAYWALK's moment card + last-standing sound (referenced), FREEFALL's words: ahead "+23 FLOORS AHEAD · KEEP FALLING" · behind "12 FLOORS TO THE LEAD · KEEP FALLING".
- **HOW TO PLAY** through the site's lazy system: DRAG TO SPIN · FALL THROUGH THE GAPS · RED = OUT · 3 FLOORS CLEAN = THE BLAZE (smashes the next floor, even red) · DON'T STALL — THE LIGHTS GO OUT · MATCH: same tower, deepest wins, THE BOTTOM (200) or 3:00 · SOLO: the PAUSE (3 a run).
- **THE MIX + CREDITS:** every FREEFALL sound balanced to JAYWALK's mix (the music ducked under the big moments; the bounce soft); every FREEFALL asset in the site's credits (nothing unused).
- **THE ROADMAP:** after F5C → the city chat switches the block on for the other games → the review (Opus + Grok, report only) → the fix pass → go-live.
- The pass: `docs/games/passes/freefall-f5c.md`.

## FREEFALL — THE REVIEW (approved Nov 27)
- **THE REVIEW = REPORT ONLY (Fable),** with Grok reviewing in parallel; Claude merges both into ONE fix list for THE FIX PASS (Opus). No game code changes in the review; its only commits are this note + the report (`docs/games/passes/freefall-review.md`, a copy at `Downloads\NEON\freefall-review\REPORT.md`). FREEFALL stays HIDDEN; THE SWITCH stays OFF.
- **ALREADY DECIDED FOR THE FIX PASS** (the review only confirms the problem is real, it does not re-report them):
  - **(1) THE WATER — both looks rebuilt from Grok's soft ripple map** `Downloads\grok\freefall\water\water-normal.png`: DAY = `water-mock-day-119-b.png` (saturated ocean blue, real swells, a ring of ripples round the tower, the amber lamp column breaking up on the waves) · NIGHT = `water-mock-night-119-claude.png` (the same in dark teal, the amber column, a few pink / violet / cyan glints, the plankton kept); `water-surface.png` NOT used.
  - **(2) "MIA IS OUT" + LAST ONE STANDING move up to the top area under the number** (today they sit over the floors below the ball).
- The pass: `docs/games/passes/freefall-review.md`.

## FREEFALL — THE FIX PASS (approved Nov 27)
- **THE FIX PASS is split:** PART A = the look + the feel (`docs/games/passes/freefall-fixa.md`); PART B = the match, stability, scoring +
  the test page; then the go-live.
- **Ben's answers to THE REVIEW's OPEN FOR BEN (Nov 27):** (1) anti-cheat ships WITH FREEFALL in PART B (S3's plausibility hold + S2's
  copycat check, server-only); JAYWALK + HIGH RISE get theirs later, in their own passes · (2) THE LOOK LOCK = the HOST's look for the whole
  match, the same on every phone (the project rule); solo locks the look for the run · (3) a silent phone in a match: keep 18 s; the host
  re-scores when that player's end lands before the cap (PART B) · (4) the budgets: TRIM, never raise.
- **Decided looks:** THE WATER = Grok's mock B (day) + Claude's night recolour (both looks, one ripple path) · THE EDGE MARKERS removed →
  the rivals' names on THE DEPTH RAIL · THE MARK = D (a ring floor: its back edge behind the ball, its front edge in front) · the callouts
  ("MIA IS OUT", LAST ONE STANDING) up under the number.

## FREEFALL — THE FIX PASS, three parts (Nov 27, from FIX A's results)
- **THE FIX PASS is now three parts:** A ✓ (the look + the feel) · B (speed by experiment + the match + stability — `docs/games/passes/freefall-fixb.md`)
  · C (scoring + the rules leaf + the shared end board + the test page + the small items) · then the go-live. (The anti-cheat of Ben's answer 1
  moves with the scoring to PART C.)
- **SPEED (Ben's iPhone after FIX A, `?fps=1`):** HITCH 29 (85 floors) + 35 (119) — nearly all single 36–44 ms "frame" stalls from floor 6 on
  (calm floors), and FIX A's spike rule dropped the tier 2 → 1 → 0 WITHOUT stopping them (the lowest look AND the stutter). The Beelink shows
  0–1: a device-only cause. Method: switches Ben A/Bs on the phone (PART B), then the real fix in PART C. JAYWALK / HIGH RISE "feel alright,
  not buttery" on the same phone: FREEFALL's constant fast camera fall shows every dropped frame as a jump.
- **THE WATER:** Ben "good enough for now" — re-judged at the end, no change in B.

## FREEFALL — THE FIX PASS, PART C (Nov 27)
- **FIX C = the LAST fix pass before go-live** (`docs/games/passes/freefall-fixc.md`): speed round 2 + the scoring (anti-cheat) + the rule-set
  leaf + the shared end board + the test page (bot match, spectate) + the finish share card + the last small items.
- **SPEED, Ben's iPhone A/B (Nov 27, `?fps=2`, hitches / floors):** baseline 31 / 94 · dpr 2: 66 / 125 · bloom 0: 17 / 71 · fx 0: 35 / 98 ·
  wall 0: 35 / 93 · tier 1: 18 / 67 · EVERYTHING OFF: 39 / 86 — NO switch helps; our work ≈ 0.6–1.1 ms a frame, long tasks 0, every hitch
  "gpu" (~30 ms wait). Not our 3D picture, not our JS. Suspects: Safari compositing the HTML layers over the canvas, or iPhone Safari's own
  frame pacing. FIX B's real-time tower "might feel smoother, nothing groundbreaking" (Ben). PART C adds `?hud=0` (every HTML layer above
  the canvas hidden) + `?empty=1` (a control: a plain spinning mesh, the same loop + meter) and takes the compositing fix regardless.
- **ANTI-CHEAT SHIPS WITH FREEFALL (Ben, Nov 27):** the too-perfect HOLD (S3) + the COPYCAT check (S2); JAYWALK + HIGH RISE get them later in
  their own passes.
- **THE FINISH SHARE CARD:** the reviewer's bigger coloured bursts + a dark vignette by day (Ben: yes).

## FREEFALL — FIX D: THE IN-PLAY HUD INSIDE THE 3D PICTURE (Nov 27)
- **THE SPEED CAUSE, FOUND (Ben's iPhone, Nov 27, `?fps=2`):** after FIX C 15 hitches / 75 floors (2.0 per 10 floors; FIX C's veil move cut
  ~40 %) · `&hud=0`: 4 / 65 (0.6 per 10) · `&empty=1`: 0 hitches in 1,800 frames. iPhone Safari is fine; the stutter = the HTML HUD layers
  over the canvas (re-rasterised with their glows on every change, composited over WebGL). FIX D draws the in-play HUD inside the WebGL picture.
- **GO-LIVE gets (Ben, Nov 27):** a small /admin HELD list + RELEASE button for runs the anti-cheat holds.
- **HOW TO PLAY:** "Multiplayer never pauses" (not "a match never pauses").

## FREEFALL — THE GO-LIVE (Nov 28)
- **SPEED SOLVED (Ben's iPhone after FIX D, Nov 28):** solo night 9 hitches / 78 floors, day 6 / 73, an 8-player bot match 1 in 30 s (was
  31 / 94 before FIX C).
- **GO-LIVE (Nov 28):** FREEFALL playable + counting ON; the city sign on SIGN_HOLD (HIGH RISE's pattern) until the CITY chat's pass installs
  the sign + billboard and lifts it; this week's featured weekly-goal pick pinned until the Monday 4 am line; the /admin HELD list + RELEASE
  button.

## JAYWALK — FIXES + MATCH (Nov 28)
- **THE BLACKBIRD SQUEEZE IS CLOSED** (Ben, Nov 28 — the player no longer sees an issue): no squeeze check, no v3. The day-trail
  readability gap stays noted as OPTIONAL, not built.
- **TESTS ARE NEVER DATE-BOUND:** dates come from "now" or a fixed test clock, never a hard-coded day. An expiring grace window (like the
  Nov 27 09:00 UTC old-phone cutoff) is tested on BOTH sides with a fixed clock.
- **JAYWALK takes FREEFALL FIX PASS B's match + stability fixes now** (S1 · S6 · S7 · S9 · S15 · the yielded duplicate tab); FIX PASS C's
  anti-cheat (THE HOLD, THE COPYCAT, END-BURST, HOLD_MAX) is the NEXT JAYWALK pass.

## JAYWALK — ANTI-CHEAT: THE HOLD · THE COPYCAT · END-BURST + HOLD CAP · "MIA LEFT" · THE DOCKS HITCH (Nov 28)
- **JAYWALK takes FREEFALL's anti-cheat (FIX PASS C):** THE HOLD (too perfect for a human → held: XP paid, the board row + AVERAGE + cards
  not written, 'held' in `rejected`, released by the owner) and THE COPYCAT (a match node mirroring another → refused 'copy', still PLAYED),
  END-BURST and HOLD_MAX. Thresholds come from JAYWALK's OWN sims: no human-like sim bot is ever held; a perfect-lookahead script always is.
- **The owner's no-HUD test (Nov 28):** hiding JAYWALK's in-play HTML made no difference (noon ~37 / ~5 vs ~36 / ~4.5; night ~29 / ~2 vs
  ~25 / ~3), so JAYWALK keeps its HTML HUD: NO GL HUD port.
- **A rival who LEAVES a match gets a "LEFT" banner** (not silence).

## THE FREEFALL DAILY (owner, Nov 26–28) — DAILY A builds the server + the run (ships HIDDEN); DAILY B the look + the go-live
- **THREE TRIES ALL DAY, the BEST counts** — JAYWALK J3's `allDay` exactly (between tries all day, from any phone; ADMITTED only after the 3rd
  try or the day's end). Everyone gets the same SERVER-SEALED tower (`dailySeed('freefall', day)` — never computable from the date: the repo
  is public). Each try ends at THE BOTTOM (floor 200) or at 3:00.
- **THE PAUSE IS ALLOWED in the daily:** 3 a try, EXACT RESUME, the dark cover, no input while held or in the 3 · 2 · 1; a hold counts only if
  the moves before it reached the server within 2 s (FREEFALL's PAUSE GAP — `MODES.daily.holds` 0 → 3) — HIGH RISE's HELD RUN = LEGS method
  (a hold = a new leg the server opens; the old leg closed first). **THE ROOM WINS:** a room that really starts a game mid-try = a FREE hold
  owed (not one of the 3). Never a pause in a match.
- **THE DAY COUNTS AT THE FIRST FINISHED TRY** (as JAYWALK): the streak, DAILY_XP once, THE GAUNTLET, THE THROWAWAY GATE count at try 1's
  finish; a better later try raises the score / points / lists / DAILY BEST; only the PLACE / the lists wait for the 3rd try or the day's end.
- **The anti-cheat applies to the daily** (THE HOLD: a too-perfect try → a non-counting finish, XP paid, /admin's HELD list; an honest try
  always wins the day) — JAYWALK's daily pattern.
- **DAILY B (next)** = the 6th ticket on the dailies screen (ORANGE — night #ffa53a, day #e0661c — FREEFALL's neon mark), the player-visible
  SWEEP → GAUNTLET rename, the share card, the go-live of the daily — checked by the dailies chat first.

## THE DAILIES — THE GAUNTLET + PERFECT WEEK (owner, Nov 26 — the dailies chat)
- **THE SWEEP → THE GAUNTLET:** all the live dailies in one streak day — hard on purpose (OVERCLOCK's "MIND GAUNTLET" tag untouched). The
  code keeps the name SWEEP until DAILY B renames what the player sees.
- **PERFECT WEEK = 5 GAUNTLETS in one Mon–Sun week** (the 4 am day line), replacing the 7-in-a-row chain.
- **FREEFALL's ticket is ORANGE** (night #ffa53a, day #e0661c).

## FREEFALL — DAILY B (approved Nov 28) — the ticket + the gauntlet + the share + the daily goes live
- **FREEFALL's ticket ink (the dailies chat, Nov 28):** NIGHT #ffa53a · DAY AMBER #c46c00 (replaces #e0661c; not yellow — mustard by day + it
  sits on the gold NEW DAILY BEST). The ticket ink stays bright amber; the PLAY / day-text contrast rule (DAILY FIX: the ink darkened for its
  TEXT to ≥ 4.5 : 1) handles the text — never darkened by hand.
- **The ticket's words = JAYWALK's 3-try ticket exactly;** the art = FREEFALL's neon mark; "N FLOORS". Six tickets + THE GAUNTLET meter fit with
  no scroll at 390 × 844 and 430 × 932, both looks; at 375 × 667 the list MAY scroll.
- **SWEEP → THE GAUNTLET in every player-visible word** (OVERCLOCK's "MIND GAUNTLET" tag untouched; code names + stored ids stay). PERFECT WEEK's
  card + text: "5 GAUNTLETS IN ONE WEEK" (Mon–Sun, the 4 am line) — no "Seven days" left anywhere.
- **The share:** FREEFALL's own section (the name white, the big N FLOORS, BEST OF 3 (· NEW DAILY BEST), 3 DEPTH BARS — never the tower);
  THE BIG FIVE stays TEXT ONLY; the text line "FREEFALL · BEST OF 3 · 84 FLOORS".
- **DAILY A's open items (Ben, Nov 28):** a held first try then an honest one → that day's GAUNTLET counter unwritten = ACCEPTED (JAYWALK the
  same) · PERFECT WEEK's card wording → this pass. DAILY A's rules ARE published (Ben, Nov 28).
- **THE DAILY GOES LIVE BY ITSELF** at the first 4 am Eastern after this deploy (HIGH RISE's pattern: liveFrom = that turn's day; /admin lists
  "LIVE FROM … 4 AM — set by the deploy", no switch, no CANCEL).

## HIGH RISE GO FIX (owner, Nov 28)
- THE SOLO GO = a transaction NEVER applied locally (FREEFALL F4B's fix): the phone starts only from the server's own stamp, never its clock's guess.
- THE MATCH END GRACE 4 s → 9 s (past the judge's 8 s lateness; FREEFALL's END_GRACE_MS).
- PLAY AGAIN after an unproven (no-connection) run TRIES A FRESH GO (a quick one, ~3 s) — counted if the line is back, else NOT COUNTED as now. Replaces "the match's GO is spent".
- "CONNECTING…" under a dimmed TAP TO START while the GO is waited for (small, quiet, no pill; both looks).
- THE GRACE FOR OLD-CODE PHONES ENDED Nov 27 09:00 UTC (as designed): the dead branch comes out of the rules + the server; the tests prove an unstamped write is now REFUSED and a stamped one still works.
- THE HUD MEASURE (lab only): ?fps=2 (hitches / floors + causes), &hud=0 (every HTML layer over the canvas hidden), &empty=1 (a bare WebGL page) on /highrise-play. Ben measures on his iPhone; only if &hud=0 is clearly smoother does a later pass move the in-play HUD into WebGL (FREEFALL's FIX D).
- HIGH RISE has no review HOLD: its daily's "held run" (lock + resume) never reads COUNTS FROM TOMORROW (a test pins it). The shared ticket's held-day wording is the FREEFALL / dailies chat's.
- OPEN FOR BEN (HIGH RISE GO FIX — the whole list: `docs/games/passes/highrise-go-fix.md`): (1) RE-PUBLISH `database.rules.nov28-gofix.json` · (2) the HUD measure on your iPhone: `/highrise-play?fps=2` · `?fps=2&hud=0` · `?empty=1` (night, then `&look=day`) · (3) JAYWALK's END_GRACE_MS is still 4 s (its next pass) · (4) HIGH RISE's anti-cheat (FIX PASS C's entry) left OPEN: Step 0 says no review HOLD.

## HIGH RISE THE TAP FRAME (owner, Nov 28)
- HIGH RISE THE TAP FRAME (owner, Nov 28): Ben's iPhone measure (`/highrise-play?fps=2`, day, ~30–35 s runs: 7 hitches / 16 floors (tap 4) · 18 / 26 (tap 11); `&hud=0` 22 / 29 (tap 17) · 15 / 28 (tap 9); worst 38–45 ms, 60 fps average) — the bare page (`?empty=1`) 0 hitches / 1,801 frames, the game 15–22 a run, mostly on the tap; the HTML HUD is not the cause → NO GL-HUD pass for HIGH RISE. This pass: break the tap frame down, move / warm / spread its work (live = invisible only), + the phone tools (the per-tap breakdown in `?fps=2`, `&bot=1` the no-finger control). Target ≈ the bare page (0–3 hitches a run).
- OPEN FOR BEN (HIGH RISE TAP FRAME — the whole list: `docs/games/passes/highrise-tap-frame.md`): (1) the four phone links, in order: `/highrise-play?fps=2&look=day` · `&bot=1` · `&touch=old` · `?empty=1` TAPPED while it counts · (2) not proven on a real iPhone: that the touch path + the armed sounds are the "tap" stalls · (3) found, not touched (a look change): on a COLD load of /highrise-play the announcer's words may be baked in the fallback face — fix it? · (4) a drop's proof chunk leaves ~100 ms later (off the landing's frames).

## HIGH RISE THE TAP BISECT (owner, Nov 29)
- HIGH RISE THE TAP BISECT (owner, Nov 29): Ben's iPhone after THE TAP FRAME (`/highrise-play?fps=2`, dd35f8d): every run 14–25 hitches / 22–30 floors, avg TAP FRAME ≈ 33 ms vs a plain frame 17 → nearly every tap drops ONE frame; our pieces all 0.0–0.7 ms, the cost is "browser" ≈ 15–20 ms, outside our JS. Fingers 17 / 22 · `&bot=1` 14 / 23 (no touch) · `&touch=old` 16 / 26 · night 19 / 27 · `&snd=0` 25 / 30 (not audio) · the bare page `?empty=1` (calm) 0 / 1801. Not touch, not audio, not our JS → a GPU-side stall on the tap. Lab switches to find it on Ben's iPhone; the winner becomes live in a short follow-up.
- OPEN FOR BEN (HIGH RISE TAP BISECT — the whole list: `docs/games/passes/highrise-tap-bisect.md`): (1) the five phone links + 4b (the bloom's real test is NIGHT: day has no bloom) · (2) if all stay ≈ 33 ms: a short lab pass with a tap that does nothing.
- ADD-ON (owner, Nov 29, mid-pass): this pass ALSO builds one small LIVE entry — a FINISHED HIGH RISE daily ticket opened "Your run is resting" on a tap (FREEFALL DAILY B's OPEN item 5) → its end screen in the sheet like FREEFALL's (`end-sheet.js`), night + day, an E2E. NOT built here: FREEFALL FIX PASS C's HIGH RISE half (THE HOLD + THE COPYCAT) — its OWN HIGH RISE pass, next; the inbox entry stays OPEN. CORRECTION to GO FIX's Step 0: "HIGH RISE has no review HOLD" was a fact, not a decision — HIGH RISE WILL get THE HOLD.

## HIGH RISE ANTI-CHEAT (owner, Nov 29)
HIGH RISE ANTI-CHEAT (owner, Nov 29 — the last HIGH RISE pass): FREEFALL FIX PASS C's two server checks, ported as JAYWALK did. (Correction: GO FIX's "HIGH RISE has no review HOLD" was a fact at the time, not a decision — HIGH RISE gets THE HOLD now.)
- THE HOLD: a judged HIGH RISE row too perfect for a human is HELD — XP paid; the board row, THE AVERAGE + the cards (ABOVE THE CLOUDS / TOP OF THE WORLD) wait on /admin's HELD LIST (RELEASE / REJECT); named 'held'. Thresholds from HIGH RISE's OWN sims (bot.js / matchsim.js at every skill): NO sim bot ever held, a perfect-timing script ALWAYS held (e.g. a perfect rate / perfect-streak length / tick-precision over N floors — pick from the data, name the numbers).
- THE COPYCAT: in a match, the on-time nodes' DROPS from the server's replay (floor, the slab's cut position / tick) compared — 30 in a row alike, or 90 % of 60+ alike → the LATER-arriving node refused 'copy' (still played through).
- THE END-BURST: a match run ending in a burst after > 20 s of silence is cut where the silence began (proof.js#END_BURST_MS).
- THE DAILY: a held HIGH RISE daily day → the day's row waits on the HELD LIST like FREEFALL's / JAYWALK's; its ticket + end card say YOUR SCORE IS BEING CHECKED (never COUNTS FROM TOMORROW); a held-run (lock + resume) that is NOT review-held still never says either.
- A held run that placed FIRST in a match: nobody wins that match (FREEFALL's rule, kept).
- OPEN FOR BEN (HIGH RISE ANTI-CHEAT — the whole list: `docs/games/passes/highrise-anticheat.md`): (1) RE-PUBLISH: nothing · (2) a held SOLO / MATCH end screen shows no line (FREEFALL + JAYWALK show none either) — want one in all three? · (3) `daily-jaywalk`'s random-course fixtures (JAYWALK's next pass) · (4) glance at /admin → Held runs after the deploy.

## THE DAILIES — THIS WEEK + THE CHAMPION RECORD (owner, Nov 29)
- SCORES has three tabs: TODAY · THIS WEEK · ALL TIME (opens on TODAY, as now). The EVERYONE / FRIENDS box works on all three.
- THIS WEEK, top to bottom: LAST WEEK'S CHAMPION banner → THE RACE (this week's overall board) with the line "MONDAY – SUNDAY · RESETS MONDAY 4 AM" → each daily's weekly board as COLLAPSIBLE rows.
- THE RACE ranks total DAILY POINTS Mon–Sun (the 4 am Eastern day line, core/daily-points.js#weekOfDay). Ties = whoever reached the total first. Each daily's weekly board ranks each player's BEST result that week in the game's own measure (floors, lanes, time, guesses…).
- THE WEEKLY CHAMPION: ONE for the whole site, crowned at Monday 4 am = last week's RACE winner. Never an account marked DON'T COUNT. The FRIENDS box never hides the champion banner. The record lasts until the next Monday 4 am. The champion LOOK on cards everywhere is the city chat's next pass (reads this record) — NOT this pass.
- NEW DAILY BEST by day: a thin foil rule under the line + a slightly deeper gold, every ticket, both looks.
- Every daily's end screen ends with SHARE + BACK TO THE DAILIES (THE DROP's included).
- A not-counting day says WHY: held for review → "YOUR SCORE IS BEING CHECKED"; a same-day new profile → "COUNTS FROM TOMORROW".
- OPEN FOR BEN (THIS WEEK — the whole list: `docs/games/passes/this-week.md`): (1) /admin's RELEASE can't un-hold a DAY — build it? · (2) RE-PUBLISH `Downloads\NEON\database.rules.nov29-week.json` · (3) the backfill: /admin → THIS WEEK · PREVIEW → Build.

## THE DAILIES — THE RELEASE + two wording fixes (owner, Nov 29)
- RELEASE (owner, Nov 29): releasing a held day on /admin's HELD list puts it back COMPLETELY — the day counts as if it had never been held: its place, DAILY POINTS, DAILY BEST, THE RACE points + the weekly best, the histogram / top / EVERYONE. The streak + XP were already paid at the finish — never paid twice. The weekly crown stays final (a release after Monday 4 am never moves a crown already given).
- One not-counting wording everywhere: "COUNTS FROM TOMORROW" (tickets + every daily end card).

- **OVERCLOCK PASS 9 (OC9, Nov 30):** the match end on the shared end-board (its 2-1-3 podium retires) · a demo for every challenge + the first-time rules card that waits (≤ ~15 s) · the after-challenge header → docs/overclock.md "OC9 — THE OWNER's DECISIONS".

## PRISM DROP — PRISM WRAP (the owner, Nov 30)
- PRISM WRAP (Ben, Nov 30): the last PRISM pass — it closes every open PRISM inbox entry + the parked tidy-ups. After it PRISM is DONE (the level-50
  skin pair + PRISM vs THE HOUSE stay parked as future features).
- Ben's calls: SOLO SCORE RUSH runs COUNT on the prism-rush board (same song, same rules, same server bound); the host-audit board-delete fix ships
  WITH its rules change (one re-publish).
- THE ROOM WINS cap (FABLE REVIEW 2's N1, before strangers): a DROP run gets 2 FREE room pauses; a 3rd+ room start spends one of the 3 player pauses;
  with none left the run keeps its clock (the existing no-pause rule).
- THE DROP at 8:00: the stat line drops "THE END" (the big 8:00 already says it) — "250 LINES".

## FREEFALL — WRAP (Nov 30)
- The HUD is never measured while the page is hidden or the stage has no size; it re-measures once on the way back; a guard re-bakes if the number sits > ~8 px from its source.
- A MATCH's last 10 s: the clock grows + pulses with a soft tick each second; a short bell at 0 before TIME'S UP. Match only; rules / judge / REPLAY = LIVE untouched.
- THE HELD WINNER: a held (too-perfect) run never takes a match's win. The win, the wins board, the win XP and Call the Winner's right answer go to the best NON-held run (replay order). The podium keeps the replay's order and never marks the held row publicly. A later RELEASE gives the held run its board row / average / cards as now, NOT the win (the honest winner keeps it).
- FREEFALL is DONE after this pass; later only on a player report.

## JAYWALK — TAP (Nov 30)
- (Nov 30) QUICK TAPS COUNT, THE MASH TRIMMED (the owner chose option 3): the owner felt fast taps weren't snappy. Cause: the view handed every tap to the engine, whose one buffered hop silently dropped a third quick tap (still logged + sent). Now the view holds taps until the engine can take one (idle, or hopping with its buffer empty): up to 2 hops waiting in total; a tap beyond that is dropped BEFORE it is logged; and a waiting tap EXPIRES 200 ms after its lift if the engine hasn't taken it, so stopping still stops (no overshoot vs today). Engine rules unchanged, so replays are identical. The hop speed (HOP_TICKS) is part of the frozen course rules and stays.

## JAYWALK — SEASONS 2 (Nov 30)
- (Nov 30) JAYWALK's daily end card: the gold NEW DAILY BEST shows only on the try that IS the day's best; a worse later try shows DAILY BEST · N LANES.
- (Nov 30) The daily sheet's load-error text says "Couldn't load your run — try again in a minute." (never "resting").
- (Nov 30) The pink SUNRISE look runs until the sun is 12° up (was 6°): ~40 → ~75 min of pink in late November.
- (Nov 30) JAYWALK's match end grace is 9 s like FREEFALL + HIGH RISE (the judge allows 8 s of lateness; 4 s scored late lines short).
- (Nov 30) A HELD solo / match run's end screen says YOUR SCORE IS BEING CHECKED under YOUR BEST (the owner's yes; the daily card's own words + style). FREEFALL + HIGH RISE add theirs in their next pass.
- (Nov 30) The TAP meter skips blocked hops (a hop into a prop) and names the worst tap's lane.
- (Nov 30) The real game fills the iPhone screen: no dead dark band at the bottom.
- (Nov 30) ONE CALENDAR (the city chat): JAYWALK's Halloween reads the city timetable's holidays row (build-up Oct 1, the day Oct 31, the end 4 am Nov 1); a moved holiday moves everywhere. Autumn, winter, Christmas, New Year's, spring and the Fourth of July have no city rows: JAYWALK-only dates, named in docs/jaywalk.md.
- (Nov 30) HALLOWEEN ramps with the city's build-up: a few pumpkins from Oct 1 → more each week; jack-o'-lanterns join near the end; the last week (from Oct 24) the purple fog + gravestones; Oct 31 jack-o'-lanterns everywhere + the pumpkin head. No bats.
- (Nov 30) SPRING: cherry blossoms, drifting petals, blooming planters. No rain, no wet reflections.
- (Nov 30) THE FOURTH OF JULY: the New Year's fireworks over the skyline in red / white / blue on Jul 4. No small decorations.

## HOLD'EM — HE11, THE FIX PASS (Ben, Dec 1 — after the first real match)
- (Dec 1) HE11: the BOARD cards are real playing cards like YOUR cards: the classic pip layouts (a 10 = ten pips) and the court figures (J / Q / K), big bold corner indexes. The 'mini' size (shown hands, the rankings sheet) stays as it is.
- (Dec 1) HE11: a card that isn't part of the winning hand at showdown stays SOLID: slightly darkened, never see-through (the felt must never show through a card).
- (Dec 1) HE11: the four-colour deck's clubs are a deeper, darker green that reads on every felt (casino, cabin, apartment).
- (Dec 1) HE11: ONE EXIT BUTTON, ONE SPOT (top-left, under the ☰). A player who isn't the host sees LEAVE TABLE. The host taps it and gets a two-button choice: LEAVE TABLE (the game goes on, the host passes to someone else) or END SESSION FOR EVERYONE (CASH: the ledger; TOURNAMENT: END GAME, placed by chips). The separate END SESSION bar and the LEAVE button by your cards are retired. The leave rules stay as they are (between hands at once; in a hand LEAVE AFTER THIS HAND / CANCEL).
- (Dec 1) HE11: NO PILLS in HOLD'EM (Ben's standing rule, Nov 13): every pill-shaped badge or label (the seat's hand tag e.g. PAIR, the winning hand line e.g. PAIR OF TENS, the POT · 620 → ZACK line, any other) becomes the house's non-pill style (a foil text line / a tag).

## FREEFALL — ENDLESS (Dec 1)
- (Dec 1) Every mode (solo, match, daily) is ENDLESS: a run ends only at the player's own out (red, the dark, a leave). No finish floor, no time cap, no clock. ("The one time someone gets to 400, the game must not end because of an arbitrary rule.")
- (Dec 1) THE BOTTOM (floor 200) is a moment you fall THROUGH in every mode (solo's existing path). ROCK BOTTOM still = reached 200 in one counted run.
- (Dec 1) THE TRENCH keeps getting slowly harder past its 4th lap (it leveled off ~floor 360) — inside every fairness rule — so every run ends by skill. The darkness pace is unchanged.
- (Dec 1) A HIDDEN SAFETY CEILING (server only: replay length / proof size / function time), set far past anything human, measured from the bots; never felt as a rule; the number named in docs/freefall.md.
- (Dec 1) MATCHES: an out player watches (WATCH) as today and can leave any time; their own XP / floors / cards settle at their OWN out; the winner, the podium and Call the Winner settle when the LAST player is out. Leaving never blocks anyone.
- (Dec 1) THE DAILY: each of the 3 tries runs to the player's own out. DAILY POINTS unchanged (core/daily-points.js — 100 max; anything past the top = 100); the daily's board ranks the real floors.
- (Dec 1) A NEW RULE SET (the server replays every result): every existing run keeps 'classic'; new runs play the new set.
- (Dec 1) The WRAP pass's match countdown (the last-10-s clock, tick, bell, TIME'S UP) is removed — there is no clock.

## HIGH RISE — ENDLESS (Dec 1)
- (Dec 1) THE ENDLESS RULE (Ben): a HIGH RISE MATCH and a HIGH RISE DAILY have NO FINISH and NO CLOCK. A run ends ONLY when the player goes out — the difficulty is the limit. ("The one time they got to 400, the game ended because of an arbitrary rule.") No 200 finish, no time cap, no longer clock either. Solo is already this way and does not change.
- (Dec 1) MATCHES: a player who goes out goes to SPECTATOR MODE (WATCH) as today and can leave any time; the match result + podium settle when the LAST player goes out. Leaving never blocks anyone.
- (Dec 1) THE DAILY: each try runs to the player's own out. DAILY POINTS unchanged (core/daily-points.js — 100 max; a run past the top just gets 100). The daily's own board ranks the real floors.
- (Dec 1) A HIDDEN SAFETY CEILING (server only): far past anything human, never felt as a rule; measured from the bots + real run lengths. Target ≈ 1,500 floors (≈ 2× the longest sim run, 670); the pass names the final number.
- (Dec 1) A NEW RULES VERSION: old runs replay on the old row, new runs on the new one.
- (Dec 1) Floor 200 stays a moment, not an end: the Mothership / TOP OF THE WORLD feat are rewards for passing it; the run goes on.

## JAYWALK — ENDLESS (Dec 2)
- (Dec 2) JAYWALK ENDLESS (the owner, Dec 1, via the city chat; the same rule as FREEFALL + HIGH RISE): no clock in a match or the daily — a run ends only when the player goes out. Course rules v3 from the next 4 am; v1 + v2 runs keep their rules.
- (Dec 2) THE MOTHERSHIP stays as the big moment but never ends a run: at its time (match 6:00, daily 5:00) the warning, the ship, the beam; everyone still in gets its card (BEAM ME UP / jaywalk-mothership); it leaves; play goes on. Never a finish, never 'taken'.
- (Dec 2) THE BLACKOUT's ramp is unchanged and is the real ending: at full pace (1.8 lanes/s) even a great run ends a few minutes later.
- (Dec 2) MATCHES: an out player spectates (can leave any time); the result + podium settle at the LAST out. THE DAILY: each try runs to its own out; lanes stay the score; DAILY POINTS unchanged.
- (Dec 2) THE CEILING (server only, never felt): 30:00 (108,000 ticks) per run — far past any human at the blackout's full pace; the replay stops there and scores the run as it stands (FREEFALL's rule).

## FREEFALL — CLOUD FIX (Dec 2)
- (Dec 2) A red /api case that stops the cloud job is fixed FIRST, before any other pass; never by loosening a check.

## LIGHTS OUT (Dec 2 — the owner; the game's doc: `docs/lightsout.md`)
- (Dec 2) LIGHTS OUT (id `lightsout`): a co-op alien-invasion horde shooter, 2–4 players + solo, one shared world, NO game server. A mothership over a neon city rooftop beams aliens down.
- (Dec 2) CONTROLS: a floating move stick (thumb anywhere on the lower half); auto-aim + auto-fire; tap an alien (top two-thirds, nearest within ~60 pt) to lock fire on it, tap empty floor to release; controller via kit/gamepad.js.
- (Dec 2) THE RUN: 10 waves (~45–60 s each) → the wave-10 overlord = the win ("LIGHTS ON") → endless OVERTIME for THE BOARD (the site's ENDLESS RULE: no clock; a hidden CEILING at 30:00 like FREEFALL / JAYWALK / HIGH RISE). Score = wave reached. A full win ≈ 9–11 min. Revive: downed → 15 s bleed-out; a teammate beside you 3 s = back at half health. Solo: one SECOND WIND, no card timer. Co-op ends when all are down, or when every living player taps CALL IT A NIGHT in an overtime breather.
- (Dec 2) CARDS between waves: everyone picks at once from 3, 10 s timer in co-op (no pick = the first card). Guns (pick one per run): MINIGUN · SHOTGUN · RAILGUN · LASER. Mods: Pierce · Ricochet · Split shot · Plasma burn · Chain lightning · Extra barrel · Big shots · Freeze · Explosive shot · Knockback. Gadgets: GRENADES · ORBIT DRONES · AUTO TURRET · SHOCKWAVE · BLACK HOLE. Team card: HEAL FIELD. ~30 cards at launch.
- (Dec 2) COLOURS: aliens one green family with glowing eyes; players CYAN · BLUE · VIOLET · WHITE with a glowing ring; RED = danger only; no gold except #1.
- (Dec 2) THE CAST (models in Downloads\grok\last-call\): WALKER = Smithy217 "Alien low poly" (CC0, aliens-v4) · SWARMER = the walker at ~0.6 with a low scrambling crawl · BRUTE = bosses\models\brute.glb (Meshy, armored grey, energy-cannon forearm; credit "3D model generated with Meshy") · OVERLORD = bosses\models\overlord.glb (Meshy paid plan — owned; glowing brain, cape, hovers). Players = Quaternius SWAT trooper (CC0). Mothership = Quaternius Pancake (CC0). Scout ship = Quaternius Striker (CC0, ~0.5×, retinted gunmetal + green glow). Both Meshy models ship SLIMMED (~0.5 MB each), auto-rigged + free humanoid animations; the brute's eyes glow in-engine; the overlord's brain glows hard. Models go in only in the MODEL CHECK pass (P2) — not P1.
- (Dec 2) THE LEVEL: the rooftop. Waves 1–3 = the central roof, the helipad = the main beam drop, crates + vents as cover · wave 4 = a walkway slams down to a lower roof + a 2nd beam point · wave 7 = THE CRASH: the scout ship is shot down and slams into a roof corner — the smoking wreck = cover + the 3rd alien entry · wave 8 = THE BLACKOUT: the city's power dies, light only from shots, rings + glowing eyes, power back for the breather · wave 10 = the overlord descends onto the helipad · overtime = everything. Glowing railings on every edge (no falling). Each change is a MOMENT (sparks, shards, beams), the clock never stops. Skylines = Downloads\grok\last-call\level\skyline-night.png + skyline-day-v3A.png (day tones the neon down). The city below = built in CODE (instanced 3D building tops, lit windows, moving car-light streaks) — no painted streets.
- (Dec 2) EFFECTS: every spark, smoke, flame and burst = the Kenney Particle Pack (CC0, already in the project; ship only the sprites used), GPU particles from a FIXED pool (tiers trim counts, never the look). The crash wreck burns with ALIEN FIRE: white-hot core → green → cyan edges (never orange / red), dark smoke, occasional spark spits.
- (Dec 2) NETWORK: deterministic lockstep over Firebase RTDB. Only inputs travel. A tick runs ONLY when every seated player's input for it has arrived (STALL, never guess). A missing player becomes IDLE from an agreed tick (a first-writer-wins marker). Desync alarm by state hashes. The server REPLAYS the input log through the same pure engine and counts only its own result. Rollback = a later option only if the stall numbers demand it.
- (Dec 2) PASS PLAN: P1 network spike · P2 model check + packer · P3 core rules · P4 cards + balance sims · P5 look: the world · P6 look: characters + effects · P7 title + end screen + sound · P8 go-live · P9 fresh-eyes review · P10 fixes.
- (Dec 2) THE FIRST REAL-NETWORK RUN (Ben's iPhone, home Wi-Fi, the live database, + 2 bots on the SAME phone): delay 4 · 3.19 stalls / min (OVER the 2 / min line), longest 1.8 s, 5 of 8 waits on Ben's OWN seat (the own-ack gate) · round trip p50 75 / p95 95 ms · own ack p50 60 / p95 75 · hashes OK (600) · 11.2 writes / s per phone, 33.7 per room · 29.4 MB / h down (3 seats). Ben's feel: "clunky / slowly responsive".
- (Dec 2) The owner's call: a NET FEEL pass goes BEFORE the model check. NEW PASS PLAN (replaces the line above): P1 network spike ✓ · P2 NET FEEL · P3 model check + packer · P4 core rules · P5 cards + balance · P6 look: the world · P7 look: characters + effects · P8 title + end screen + sound · P9 go-live · P10 fresh-eyes review · P11 fixes.
- (Dec 2) THE FEEL RULE: your OWN trooper always answers your thumb at once (the next frame), whatever the network does. Freezes are the last resort, not the normal answer to a late message.
- (Dec 2) The own-ack gate STAYS for the CONFIRMED world (a phone never commits ahead of what the database holds) — prediction and rollback live ON TOP of it, never instead of it.
- (Dec 2) P2 NET FEEL PASSED on Ben's iPhone ("definitely better than before"): delay 1, rollback window 30, 0 freezes on Wi-Fi; on 1 bar of 5G 0.77 freezes / min, and the game survived a 6.6 s blackout with no desync. The leftover test matches under `lo/` wait for the go-live sweep. When a seat's line dies the whole room waits (lockstep) — the IDLE give-up time is set in P4.
- (Dec 2) THE CAST (final — replaces the CAST line above): TROOPER = Quaternius SWAT (CC0) · WALKER = Smithy217 "Alien low poly" (CC0 mesh, Meshy rig) · SWARMER = Meshy Pro (owned) — the low knuckle-walker, ~0.9 m running · BRUTE = Meshy free plan → credit "3D model generated with Meshy" · THE OVERLORD = Meshy Pro (owned; hovers) · THE MOTHERSHIP = Pancake (CC0) · the SCOUT SHIP = Striker (CC0, ~0.5×, gunmetal + green glow in code). The rigged files: Downloads\grok\last-call\rigged\ (+ its NOTES.md: every clip, its in-place speed, the licences).
- (Dec 2) THE WALKER keeps its plain UPRIGHT walk (no zombie shamble — zombies were left out on purpose). Each enemy MOVES differently: the swarmer a low run, the walker upright, the brute a stooped stomp.
- (Dec 2) THE SWARMER NEVER STANDS UP: its rig is 1.9 m upright (taller than the trooper), so its upright Attack / Hit / Death clips are NOT used. A hit = a white flash + a small knockback (code); its attack = a quick lunge from the crawl (code: pitch forward + a root dash); its death = a short low collapse + a green burst.
- (Dec 2) HITS on the swarmer + the walker = the flash + the knockback only (no hit clip). DEATHS everywhere stay short and punchy (≤ 1 s, then a green burst) — 3 s death clips clutter a horde; trimmed or replaced in code.
- (Dec 2) THE OVERLORD is not rigged: float / bob / tilt / landing / slam / cast are code motion; the cape sways in a vertex shader.
- (Dec 2) ANIMATION SPEED ALWAYS MATCHES MOVE SPEED (the playback rate scales from each clip's in-place speed in NOTES.md) — no foot slide.
- (Dec 2) LICENCES: the Mixamo clips are used only BAKED into the game's own files — the raw FBX / clip files are never committed. The brute's "3D model generated with Meshy" goes in the credits.
- (Dec 2) THE CAMERA: tilted (~50°, not straight down), the trooper about a thumb-width tall on an upright iPhone — a tuning number; the final tune in the look passes.
- (Dec 2 — P4, CORE RULES) P3 passed: 7 models 19.2 MB → 1.13 MB, 60 fps at 4× CPU and on Ben's iPhone (night, 64 aliens: 60 fps, 1 % low 55.6). The trooper, walker and swarmer look good. The BRUTE and THE OVERLORD look like they're missing pieces (Meshy's open shells + the packer's heavy slimming) — P4 re-packs them lighter first; if they still look broken, replacement models come when Grok is back (same sizes + roles, so nothing else changes).
- (Dec 2 — P4) STARTING GUN: each player picks RAILGUN or LASER on the start screen (one tap); MINIGUN + SHOTGUN come from cards (P5).
- (Dec 2 — P4) A WAVE ENDS when every alien is cleared → a short breather + the card pick (simultaneous, 10 s). No wave timers.
- (Dec 2 — P4) THE DROP-OUT RULE: a seat whose line is dead for 8 s is set aside — its trooper stands still, protected, NOT downed, not counted for the wave — and the room plays on; it rejoins the moment the phone reconnects (P1's IDLE / WAKE, the give-up time = 8 s, a tuning number).
- (Dec 2 — P4) THE BRUTE'S WARNING: the cannon muzzle charges brighter for ~1 s with a thin aim line at the targeted trooper, then the blast — always dodgeable by stepping aside. The barrel tilts up ~15° so the pose matches the aim.
- (Dec 2 — P4) The run (as locked): waves 1–3 the central roof (helipad = the main beam drop) · wave 4 the walkway to the lower roof opens (2nd beam point) · wave 7 THE CRASH (a scout ship crashes into a roof corner: the burning wreck = cover + a 3rd alien entry) · wave 8 THE BLACKOUT · wave 10 THE OVERLORD lands on the helipad · then endless OVERTIME. ~9–11 min to beat the overlord, solo too. Glowing railings, nobody falls.
- (Dec 2 — P4) THE ENDLESS RULE + THE CEILING (the site's rule, as in FREEFALL / JAYWALK / HIGH RISE): OVERTIME never ends by a clock; the hidden server-only safety ceiling at 30:00.
- (Dec 3 — P5, CARDS + BALANCE) P4 passed: the run is 9:37–10:08 to beat the overlord, 128 aliens hold 60 fps, the overlord re-pack fixed it. The owner's calls on P4's open items: WALKING INTO AN ALIEN HURTS — KEEP (`ALIEN.touch` stays on) · THE BRUTE gets REPLACED when Grok is back (a Meshy Pro regeneration from the approved brute design art, then rigged — same size + role, nothing else changes) · THE HOLD's lines wait for the owner's stick reading.
- (Dec 3 — P5) THE DECK: ~30 cards, rarities COMMON / RARE / EPIC, categories STATS · SUSTAIN · GUN MODS · TEAM · WILD · GADGETS. MINIGUN + SHOTGUN arrive as RARE gun-swap cards. The 5 GADGETS (GRENADES · ORBIT DRONES · AUTO TURRET · SHOCKWAVE · BLACK HOLE) fire AUTOMATICALLY on a cooldown — one thumb, never a button. No homing (pointless with auto-aim). New cards later = new data rows.
- (Dec 3 — P5) THE DIFFICULTY TARGETS (judged with human-like bots): a first-timer solo goes down around waves 5–7 · a decent player beats the overlord about 1 try in 3 · a decent 4-player team about 60 % · OVERTIME ramps until even great teams fall (median a few waves past 10; nobody near THE CEILING).
- (Dec 3 — P6, THE WORLD'S LOOK) P5 passed every difficulty target (first-timer solo ≈ wave 6 · a decent solo 34 % beat the overlord · a team of four 64 %, a pair 47 % · a winning run ≈ 10.5 min · no must-pick, no useless card). The owner is play-testing the team damage scale (×3.3 for four) before any change.
- (Dec 3 — P6) THE BRUTE is being regenerated in Meshy by Grok (same size + role); it lands in P7. The Grok gameplay mocks are DROPPED: the real game's own screenshots are what the owner judges.
- (Dec 3 — P6) THE ROOF: a working rooftop — AC units, vents, a water tank, crates, a radio antenna = the cover (P4's gray boxes, same footprints, same rules); the HELIPAD in the middle (the H lit by night); GLOWING RAILINGS at the edge (cyan by night, plain metal by day). The roof's colours must CONTRAST with the grey aliens (they read at a glance in every look).
- (Dec 3 — P6) THE BLACKOUT (wave 8): NIGHT = the whole city's lights cut (skyline included), each trooper gets a FLASHLIGHT CONE, the aliens' green glow is what you see coming · DAY = the mothership moves over the sun → the roof falls into a huge shadow, the same flashlights.
- (Dec 3 — P6) VARIETY: each match gets a SKY VARIANT from its seed — DAY noon or golden hour · NIGHT deep blue or purple-pink — a colour shift of the approved skylines (no new art). No rain, no wet reflections.
- (Dec 3 — P6) THE CRASH (wave 7): the scout ship streaks across the skyline, hits the roof corner (flash + a short screen shake), leaves a wreck burning green alien fire = cover + the 3rd alien entry. P6 builds the crash + the wreck; the fire / sparks get their final polish in P7.
- (Dec 3 — P6) THE CAMERA stays at 50°: the skyline fills the top band beyond the far railing, the streets show below the near railing — you always feel high up.
- (Dec 3 — P7) THE OWNER'S VERDICT after P6 (his iPhone): "It's alright. I'm not impressed. I beat it the first time I tried, I made it to overtime. Controls are a little clunky. Doesn't look premium. I don't like it." On the controls: "not very responsive" — "the stick is too big, you have to make big motions."
- (Dec 3 — P7) THE OWNER'S CALL: STOP the look work; a FEEL pass first. The new pass plan: P1–P6 ✓ · **P7 FEEL** · P8 look: characters + effects · P9 title + end screen + sound · P10 go-live · P11 fresh-eyes review · P12 fixes. If the game still doesn't grab him after P7, the game itself gets rethought before more passes.
- (Dec 3 — P7) THE FEEL RULE grows: your trooper goes exactly where your thumb says, the moment you move it — small thumb motions, never big swipes.
- (Dec 3 — P7) THE CAMERA RULE: characters must be big enough to FEEL on an upright iPhone (P6's whole-roof camera, trooper ~42 pt, is too far).
- (Dec 3 — P7) THE DIFFICULTY was tuned to bots weaker than real players: a skilled player beat the overlord on his FIRST try. Retune to real players.
- (Dec 23 — P8) LIGHTS OUT IS WORKED ON AGAIN (it was paused on Dec 15). It stays HIDDEN: the lab only, no games-list row, no city sign, online play stays off (`lo/` stays closed), no rules change.
- (Dec 23 — P8) THE BRUTE's MODEL IS KEPT (this replaces "THE BRUTE gets REPLACED" above: no Meshy regeneration). Its RIG was the fault, not the mesh: 182 of the 424 upper-skull vertices carry more than 10 % weight from bones other than the head (the left arm, both shoulders, the spine), so the cannon arm drags the face; the hand-set Aim pulls the cannon across the belly and cranks the neck.
- (Dec 23 — P8) THE SOUND: the owner's 23 ElevenLabs picks (paid plan; `Downloads\grok\last-call\sounds\picks\`). The dash sound waits for the dash.
- (Dec 23 — P8) The owner asked for a SWARM on this pass: "Swarm it. Use as many agents as you need. Work as hard as you need to. Just do it right, make it look good." (subagents at high effort; the quality of the picture comes first).
- (Dec 23 — P8) NEXT after this pass: the owner plays it, then decides on the dash + the difficulty.

## FREEFALL — A RUN ALONE IN A ROOM (Dec 2)
- (Dec 2) A FREEFALL match where only ONE player really played (passed a floor): that player's run counts as a PROVEN SOLO RUN — the freefall-solo DEEPEST RUN board (all time + this week), THE AVERAGE, the cards (SPLASHDOWN / TERMINAL VELOCITY / ROCK BOTTOM), exactly as a solo cartridge run would. NO win, no placing, no win rate, no wins board, no night points, no Call the Winner — nothing a lone room could farm.
- (Dec 2) THE HOLD still applies to that run (too perfect → held as any run); the daily match ceiling (20 room matches a day) still applies.
- (Dec 2) Same rule for JAYWALK / HIGH RISE ONLY if their per-run "best" board (a proven run replayed from the player's own proof) is dropped the same way — their match-only records stay off.

## SIDEWAYS (Dec 3) — the owner's decisions
- A HOLD-input driving game: a neon car auto-drives an ELEVATED HIGHWAY of corners above THE HARBOR. HOLD = drift (the car slides sideways into the corner), RELEASE = straighten. Off the road = out. ENDLESS (no finish, no clock): faster, sharper, trickier the longer you last.
- Game id `sw`. Built on the beelink.
- Camera: ANGLED OVERHEAD that follows the car (like JAYWALK); the road climbs the screen.
- Score: CORNERS CLEARED (one number). Drift-combo bonus = maybe later, after the feel is proven.
- The car: "80s Car" by Nick Ladd (CC BY 3.0, credited) — a 1980s wedge supercar, Vice City / Miami-night vibes, UNBRANDED (no make, badge or text). One "Paint" material = the car's colour (later: each ghost its own colour).
- The road: elevated highway only; the skyline as backdrop; bridges = later variety; NO tunnels (they hide the car from the overhead camera).
- Pass 1 = THE FEEL LAB only (fun on the iPhone in 5 minutes → build the rest).
- The formula it keeps: one input · answers the finger instantly · same course for everyone (matches = ghosts on one seed, never real-time netcode) · readable at a glance, hard to master · endless + escalating.

## SIDEWAYS — the owner's decisions after P1 (Dec 3)
- P1 verdict: "we're onto something good." Late road = smooth slides; the car's size (3.6x) is right; THE STRAIGHTEN assist stays.
- THE STEERING (the owner's issue: a correction tap right after a corner turned the car toward the NEXT corner, into the wall): three modes to compare on the phone, the winner becomes the game — ROAD-AHEAD (default: a press turns toward where the road goes a short way ahead), SPLIT (left half of the screen turns left, right half right), NEXT (P1's: toward the next corner).
- Correction taps are a natural part of the game (fine adjustments) — never punished.
- BRIDGES = THE GEAR UP GATES: every stage ends on a short, straight Art Deco suspension bridge (a breather); on it the world shifts (GEAR UP) and you come off faster into a harder stage. Built to match the owner's approved paintings (Downloads\grok\sideways\look\bridge\) — P2B builds the full bridge.
- THE SKY: 4 night stages (purple, magenta, teal, midnight) + 4 day stages (peach, rose, gold, mint); each GEAR UP crossfades to the next, looping. Clouds drift below the road; the water far below reflects the sky. Dreamy and vivid around the road — THE ROAD ITSELF ALWAYS STAYS CRISP AND HIGH-CONTRAST.
- THE TITLE = Downloads\grok\sideways\title\v2\sideways-title-v2-A.png (a dark backing behind it by day) — P2B.
- PERFECT (P3): a corner taken on a tight line, exiting straight + centred, judged by the ENGINE from the replay (so it's verifiable), judged by the RESULT, never the number of taps. A PERFECT flash at the top for < 1 s, a tally under the score, "N PERFECTS" on the end card, the big backfire. The score stays CORNERS CLEARED.
- Later, maybe: BEST STREAK (most perfects in a row).
- P3 sounds: GEAR UP = gear-up.mp3 by default, gear-up-reversed.mp3 on a lab switch (its punch timed to the shift). BACKFIRES vary: 1–4 pops mixed from backfire-1/2/3/4 (-v2 where present) with small pitch/volume changes, sometimes ending on one big loud bang (backfire-2), backfire-3 only as a small trailing pop; each pop = its own exhaust flame; long drifts, perfects and GEAR UP get the big burst.
- The controller (a HOLD channel in the shared kit + the CONTROLLER MARK) comes with the matches pass, not now.

## SIDEWAYS — the owner's verdict after P2A (Dec 3)
- STEERING: SPLIT felt the most intuitive + natural (two thumbs). But one-handed play matters too → BOTH become a PLAYER SETTING: ONE THUMB (= ROAD-AHEAD: hold anywhere) and TWO THUMBS (= SPLIT). NEXT is dropped. Both must be tuned to the SAME difficulty (they share boards). If, after this retune, one is clearly easier for a real thumb, the owner commits to one.
- TOO EASY: the owner's FIRST run with SPLIT = 70 corners, 187 s, and the start felt slow. New targets: a first run ~45–60 s · a decent player ~90–120 s · a great run 3+ min. The road itself gets harder first (faster start, steeper stages, meaner corners, a narrower road later); OBSTACLES only later, if a retuned road still feels easy.
- THE GHOSTING (the owner's screenshots, Downloads\NEON\sideways-p2b\): at night, glowing barrier-tube lines appear in the wrong places (across the road, across the sky), worst in the first seconds of a run — a bug.
- POSSIBLE MOTION SICKNESS (unconfirmed — the owner felt off that day): a CALM CAMERA lab switch to test it.

## SIDEWAYS — the owner's verdict after P2B (Dec 4)
- Everything felt good. KEEP BOTH steering modes (ONE THUMB + TWO THUMBS) as the player setting for now.
- THE LOGO: the owner picked "DRIFT" — Downloads\grok\sideways\title\v3\title-4-drift.png (slanted capitals with speed trails, violet → cyan, a crisp white edge). It replaces title v2 A.
- P2C = THE WORLD: the real bridge (to the owner's approved paintings), Art Deco towers through the clouds, the billboards, the title screen. Then P3 = THE WOW (effects + every sound).

## SIDEWAYS — the owner's notes after P2C (Dec 4)
- STEERING: TWO THUMBS only — decided. ONE THUMB (ROAD-AHEAD) and the setting are removed.
- NEON: the 8 pairs from P2C's add-on stay (a new pair each GEAR UP, from the seed).
- BILLBOARDS: "they look dumb" → removed.
- THE BRIDGE: looks good, but NO FADE under the arch/crown — it's a straight; it stays solid and you drive under it.
- THE TITLE SCREEN: the pink + blue barriers interfere with the logo → a dark band behind the logo (night too); the text + button lower so the car is never covered; the title's neon pair never fights the logo's violet → cyan.
- SIDEWAYS's ACCENT = a deep ELECTRIC VIOLET (its buttons + its end-screen bar) — deeper than PULSE's #a374ff so the two never look alike.
- JET FLY-BYS: on hold. BEST STREAK + obstacles: later, maybe.
- THE NEON MARK (the games-list icon): still open — the owner picks from new sketches later.
- P3 split: 3A = the fixes + every visual effect · 3B = every sound + the music + the mix.

## SIDEWAYS — after P3A + the sound (Dec 4)
- P3A verdict: everything looks good.
- THE iPHONE STUTTERS (the owner's 56 s day run: 59.9 fps, p99 21 ms, 40 frames over 20 ms — "road" 9 from our road rebuild, "frame" 31 with our code at ~1 ms = the GPU) → fixed in this pass.
- GEAR UP: gear-up.mp3 is the DEFAULT; gear-up-reversed.mp3 on a lab switch (its punch timed to the shift) — the owner compares in game.
- BACKFIRES vary: 1–4 pops mixed from the four files with small pitch/volume changes, sometimes ending on ONE BIG LOUD BANG (backfire-2); backfire-3 sounds weak → only a small trailing pop; each pop = its own flame (3A).
- The crash's rail-hit may sound harsh (clipped in the original) — the owner judges it in game.
- Sound is polish: the game works silently.

## SIDEWAYS — after P3B (Dec 4)
- THE SOUND: the screech sounds good. GEAR UP's synth "whoomph" sounded loud + out of place → replaced by CAR sounds (an upshift + a turbo blow-off — Downloads\grok\sideways\fx\sounds\gearup-v2\, CC0), quieter, under the engine's level.
- THE iPHONE HITCHES: P3B fixed the road's ("road" 0 now), but ~1.7 % of frames still run 25–35 ms, the same at 3× and 2×, day and night, our code ~1 ms on each (the GPU wait). FREEFALL on the same phone shows the SAME kind but ~3–5× fewer (10 in 48 s) → part Safari, part SIDEWAYS. Suspect: per-frame buffer uploads (the road ahead, skid marks, trails, particles). Target: FREEFALL's rate or better.
- THE END SCREEN = the site's shared one, FREEFALL's shape + one line: "N PERFECTS".
- THE SHARE CARD = the owner-approved mockup (Downloads\NEON\sideways-p4a\share-card-mockup.png).
- THE NEON MARK = BACKFIRE: a royal-blue 80s wedge car, red tires, an orange → yellow → white-hot flame from the exhaust, violet speed lines (not JAYWALK's red, not the usual pink + cyan).
- P4 split: 4A = THE GAME: SOLO · 4B = THE MATCH (ghosts on one road, spectate, the settle) + THE CONTROLLER.

## SIDEWAYS — after P4A (Dec 4)
- P4A: the end screen, the share card + the mark look right. Rules re-published.
- THE iPHONE HITCH HUNT (?fps=2, at OUT): all on 87/5,166 (1.7%) · hud=0 29/2,671 (1.1%) · fx=0 58/3,589 (1.6%) · trails=0 36/1,910 (1.9%) · road=static 58/3,412 (1.7%, the kind flipped gpu → busy) · FREEFALL 0.35%. Only the HUD helped → THE HUD moves into the 3D view (FREEFALL's hudgl.js way); the rest is "busy" (Safari outside our code: suspect garbage + upload spikes, the most 87 KB a frame).
- THE STRAIGHTEN is REMOVED (it felt like auto-steer; the owner steers with two thumbs). An engine-rules change: a new rule-set version.
- GEAR UP must be MUCH LOUDER — a big moment: above the engine, the engine dips under it, the big backfire bang on the shift.
- THE MATCH (2–8): one seeded road, each player's own run; rivals = see-through ghost cars, each its own paint; no collisions; off-screen rivals = edge markers; out → OUT card → Call the Winner → WATCH THE LEADER; ends when the last car is out or at THE CAP 4:00 (THE BELL · TIME'S UP); ranking = corners, a tie → the earlier tick that reached it; the podium + REMATCH; the look = the match kit's host AUTO / DAY / NIGHT, locked per match.
- THE CONTROLLER: a HOLD channel in the shared kit; left side = left, right side = right; the same input log as touch.

## SIDEWAYS — before GO-LIVE (Dec 5)
- The owner: "too easy with two thumbs — it's missing something." → 4C = TRAFFIC + THE MEANER CURVE, before GO-LIVE (the boards open on the final game).
- TRAFFIC: slower cars driving THE SAME WAY as you, in the highway's lanes; you overtake them, mid-drift. Hitting a car = OUT (cause "HIT A CAR"), one rule, no lives. Stage 1 is CLEAN (learn the drift); traffic starts after the first GEAR UP and gets denser each stage; there is ALWAYS a way through (never a wall); bridges stay clear (the breather). Seeded — everyone in a match meets the same cars; the judge replays them.
- NEAR MISS: a close pass = a whoosh + sparks + the passed car's horn — feel only, NO score. The score stays CORNERS.
- THE MEANER CURVE: a faster start, bigger GEAR UP jumps, hairpins + S-bends sooner. New targets: a first run ~30–45 s · a decent player ~90 s · a great run 3+ min.
- The cars: JAYWALK's Kenney models (CC0, already credited): sedan, hatchback, taxi, van + a box truck. Night = lit (headlights + taillights), day = pastel paint.
- Sounds from the repo: the near miss = FREEFALL's whoosh (pitched for a car); the horn = JAYWALK's horn.mp3 (truck-horn.mp3 for the box truck); the car crash = Grok's car-crash.mp3 if in Downloads\grok\sideways\fx\sounds\traffic\, else SIDEWAYS's crash-b.mp3.
- Later, only if it still feels easy: ROADWORKS (cones closing lanes) · OIL SLICKS · HOT STREAK.

## SIDEWAYS — HOT STREAK + THE ICON (Dec 6)
- 4C (TRAFFIC + THE MEANER CURVE) shipped; the owner reviews it on his phone (the difficulty verdict comes with pass 5).
- HOT STREAK (fun, not difficulty): a PERFECT corner or a NEAR MISS on a car = +1. A corner that is NOT perfect knocks it down ONE level; a barrier scrape resets it to 0. Levels at 3 · 6 · 10 = HOT · ON FIRE · NUCLEAR. LOOK + SOUND ONLY — never speed, never the score (CORNERS), never the boards. The end screen gets "BEST STREAK n". In a match only YOUR streak shows (ghosts stay plain).
- THE NEON MARK = CHEVRONS, the owner's pick: a WHITE plate (#fff4ea) with three RED chevrons (#ff2a3a), a grey post — the game's own corner sign. SIDEWAYS's accent stays electric violet. BACKFIRE retired.
- Later: THE COP CHASE (a passed cop car lights up + chases you for a stage; reach the bridge to lose it; seeded + judged) — the owner liked it, after GO-LIVE. Also later: YOUR BEST AS A GHOST (solo).

## SIDEWAYS — GO-LIVE (Dec 6)
- 4C (TRAFFIC) + 4D (HOT STREAK + the CHEVRONS icon) reviewed on the owner's phone. Difficulty: OK for now — tune later from players' feedback (the tg / tp columns in tuning.js).
- HOT STREAK FIX (the owner's run: 18 PERFECTS in 37 corners → BEST STREAK only 3 — the level-drop rule wiped every streak at HOT): a corner that is NOT perfect now HOLDS the streak; a PERFECT or a NEAR MISS = +1; a barrier SCRAPE = 0. Levels stay 3 · 6 · 10 (HOT · ON FIRE · NUCLEAR). Display only.
- THE iPHONE HITCHES: ~1.4–1.5 % with the 3D-view HUD (2.0 % with the old HUD); the last fix = the big upload frames (85–132 KB, a new bridge's copy once a stage) → spread them; then the hunt stops (60 fps holds).
- GEAR UP: +6 dB becomes the default. THE SHARE CARD: the hero car gets THE BURST (its exhaust flames). Cars far up the road fade under the score's block.
- GO-LIVE: SIDEWAYS opens to everyone and counts (XP, the streak, THE BOARD). THE DAILY comes later via the DAILIES chat. Later: THE COP CHASE · YOUR BEST AS A GHOST.
- FREEFALL's two match fixes (found by SIDEWAYS P4B's review) are done in this pass.

## SIDEWAYS — after GO-LIVE (Dec 6)
- THE BLANK SCORE: the owner's iPhone — after a few REMATCHES the CORNERS count at the top went BLANK. The chat's read: no lost-context handling + the HUD's canvases emptied after upload + leaks across rematches.
- THE END SCREEN must match FREEFALL's: the owner's real counted run — the board sat at the BOTTOM after a big empty gap (he had to scroll), no logo header, a plain black background.
- The game card's tile = the CHEVRONS mark, like JAYWALK / HIGH RISE / FREEFALL draw their own mark (pass 5's road + car drawing came from a wrong line in its brief).
- THE BOARD: SIDEWAYS's tab goes RIGHT AFTER FREEFALL's.
- THE STREAK's SOUNDS: the constant rhythm pops / backfires at ON FIRE + NUCLEAR are annoying → the SOUNDS stay normal (backfires only at their usual moments, as before the streak); the FLAMES + visuals still build. Reaching a level = ONE short sound, never a rhythm.
- THE MUSIC: SIDEWAYS gets its own driving tracks (Grok, Downloads\grok\sideways\music\): NIGHT = night-drive.mp3 ("Chillwave Nightdrive", Bogart VGM, CC BY 3.0), DAY = day-drive.mp3 ("happy lofi day", Tarush Singhal, CC0); the backups night-drive-b / day-drive-b behind a lab switch until the owner picks by ear.
- CAMERA FEEL (subtle): a small zoom-out kick at GEAR UP, a tiny shake on a near miss, a short pull-in when NUCLEAR hits; reduced motion / effects = none.
- Next: THE GARAGE (paints + underglow via the site's unlocks) · THE DAILY (the DAILIES chat) · YOUR BEST GHOST + THE COP CHASE · the day look + a rare night rain stage.

## DAILY RUNS COUNT ON THE BOARDS (Dec 7)
- The owner's call: a daily try is a real, server-proven run — it counts on its game's ALL-TIME per-run board like any solo run. (His FREEFALL daily try, Mon Dec 7: 239 floors, NEW DAILY BEST — never reached FREEFALL · DEEPEST RUN, his all-time 199.)
- A finished, counted daily try ALSO counts as a proven solo run on its game's per-run ALL-TIME board (+ this week): FREEFALL `freefall-solo` (DEEPEST RUN), JAYWALK `jaywalk-solo` (FARTHEST RUN), HIGH RISE `highrise-solo` (TALLEST TOWER) — with THE AVERAGE and the cards from the server's own replay, exactly as a solo cartridge run.
- NEVER a second XP, streak day or progression payment (the daily already paid — nor a second counted play). Daily points, the daily's own board / ranks / histogram, THE GAUNTLET, PERFECT WEEK, THE RACE — unchanged.
- A HELD daily try (too perfect) writes no board until /admin RELEASE; a RELEASE now also writes its per-run board row + average + cards (once).
- THE RECOUNT: a one-time owner-only /admin action re-judges every daily try whose PROOF IS STILL STORED (proof legs are kept PROOF_DAYS = 7) and credits the per-run boards the same way; a try whose proof is gone is SKIPPED — never an un-replayed score (never XP / streak; idempotent; audited).

## SIDEWAYS — players' feedback (Dec 7)
- PLAYERS (friends, live): Justin — "too easy" (69 corners on an early run; likes the traffic). Bill — the score "occludes your vision, especially in the faster levels" → move it to the side; "cars spawn too close to the gates in the later levels — semis spawn directly on top of me."
- THE SCORE moves to the TOP-RIGHT corner (smaller), PERFECT + STREAK stacked under it, right-aligned — the road ahead (the top-centre) stays clear. The end screen is unchanged.
- FAIR TRAFFIC: the clear stretch after a gate scales with SPEED (≥ ~2.5 s of travel at that stage's speed, not a fixed time); every car is VISIBLE ≥ ~1.5 s before you reach it (a reaction-time rule in the generator, part of THE GAP RULE); cars fade in from far up the road, never pop in close.
- THE MEANER CURVE II: bigger speed jumps at each GEAR UP (it must FEEL like a gear change), a few cars from stage 1 (outer lanes only), the middle lane + pairs a stage sooner, hairpins + S-bends sooner. New targets: a first run ~25–35 corners · decent ~50 · great 100+.
- A NEW RULE SET v7 → SIDEWAYS's board starts FRESH (only v7 runs ranked); older runs are hidden, never deleted; XP + streaks already earned stay.
- THE MUSIC: the owner keeps the picks (night-drive + day-drive) → the backups + ?music=b + their credits go.
- THE LAG the owner felt after 5B: every ?fps=2 test (day / night, music on / off) read the normal baseline (1.5–1.9 %, 60 fps, 0 frames over 64 KB) — no game cause found; likely Low Power Mode / a hot phone.
- Later: NITRO STRIPS (a lane strip on a straight: drive over it = a ~2 s surge + HOT STREAK +2; optional, fair-placed — the owner held it for now) · THE GARAGE · THE DAILY (the DAILIES chat) · YOUR BEST GHOST + THE COP CHASE · the day look + a rare night rain stage.

## SIDEWAYS — the spawn bug (Dec 8)
- Bill (live, after P6): "Text looks great. The spawn issue is still there." His recording (Downloads\neon\sideways-spawn-bug\): right off a GEAR UP bridge a grey car FADES IN 1–2 car lengths ahead in the next lane, inside the view, then a van is beside him. The cars materialise next to the player at the bridge's far end instead of being seen far up the road.
- The chat's read: traffic.js places a stage's pattern on THE PACE CLOCK (an ideal centre-line driver at the road's speed) and a car is on the road "from the moment it passes A" (the bridge's far end). Real players LAG the pace (drifting), so a car that enters at A can appear right where a real player is. P6's REACTION RULE was proven against the pace, not a real lagging player.
- THE RULE (absolute): no traffic car ever becomes visible — or exists — closer than THE SEE LINE ahead of the player's own car (≥ ~1.5 s of travel at the stage's speed, and never inside the camera's view at all on its first frame), for ANY real player — fast, slow, drifting wide, lagging the pace by any amount, and in a match's ghost view. Cars come into view from the far end of the road, solid, never a fade-in up close.
- A NEW RULE SET v8 (where cars may exist changes); the board is NOT reset — v7 + v8 runs rank together (the difficulty is unchanged).
- ADD-ON (mid-pass) — THE OTHER HALF (Bill, live: "after that stage you start to speed past the spawn point. I just put up a 142 and for a while there were no cars at all"): in the late, fast stages a good player runs AHEAD of the pace → the road ahead goes EMPTY (and the late game turns easy). THE FIX covers both halves: the traffic a player meets is laid relative to THAT PLAYER's own progress (never the ideal pace) — every stage keeps its density from its first car to its exit for ANY real player; the clear stretch + THE GAP RULE kept; deterministic + judged. Prove: the longest car-free stretch a stage before → after (500 seeds), zero cars inside THE SEE LINE, the sim table before → after.
- ADD-ON (mid-pass) — A 142 DIDN'T REACH THE BOARD (Bill, v7 solo): prove the phone = the judge for FAST runs; any divergence fixed at its cause (a unit pin); nothing else refuses a long solo run; a read-only look at his live record if safe. v8 carries the fix.

## SIDEWAYS — THE REVIEW (Dec 8)
- **SIDEWAYS has had no review yet** — JAYWALK (`docs/games/passes/jaywalk-review.md`), HIGH RISE (`highrise-review.md`) and FREEFALL (`freefall-review.md`) each had one before / at go-live; SIDEWAYS went live on Dec 6 (P5) and was tuned twice since (P6 · P6B) without one. This is it.
- **THE REVIEW = REPORT ONLY (Fable).** No game code changes; its only commits are this note + the report (`docs/games/passes/sideways-review.md`). SIDEWAYS is LIVE: nothing is opened or written on the live site — every run / match on the emulators or the test page's bots.
- **THE FIX PASS (Opus) follows from its list** (MUST · SHOULD · NICE, each with What · Where · Reproduce · Fix · Size).
- **The known questions it confirms or clears:** (1) THE HOLD (≥ half the corners PERFECT) against honest strong players — the owner's own runs 18 / 37 + 16 / 35, a friend's 142 never on the board · (2) THE DIFFICULTY for a real thumb (friends: "too easy" — 69, 142) · (3) the DAY look (the road reads flat / grey) · (4) the corner HUD on every stage, both looks · (5) the end screen = FREEFALL's, no scrolling · (6) the music + camera feel · (7) anything that pays or ranks a score the phone didn't show.
- The pass: `docs/games/passes/sideways-review.md`; the shots + sheets: `Downloads\NEON\sideways-review\`.

## SIDEWAYS — FIX A, THE RULES (Dec 9)
- **From THE REVIEW** (`docs/games/passes/sideways-review.md`): M1 · M2 · S1 · S10 · S8 · S3 · S5 · S6 · S7 · S9 · S16 · S17 · S19. The pass: `docs/games/passes/sideways-fixa.md`.
- **THE REVIEW's owner calls:**
  1. **THE HOLD** — "50 % PERFECT from 30 corners" goes NOW (600+ corners in one run stays). A held SIDEWAYS row NEVER loses a match win (the replay's order stands: `heldWinners` / `passNight` skip SIDEWAYS). The judge LOGS the script's signature (ACE-AGREE / ACE-WANT — the review's M1 (b)) on every judged run of 40+ corners for a week — NO enforcement yet. The owner releases the held list on /admin.
  2. **THE DIFFICULTY** keeps climbing past stage 9 + stage 2's GEAR UP softer (+4.0 → +3.0 m/s) = **rule set v9**. NO board reset now — one fresh board comes after THE COP CHASE (+ maybe JUMPS), so the board resets once; but from this pass ONLY v9 runs RANK (existing rows stay; a phone can't claim v7 / v8 to rank — the review's S10).
  3. **The day look:** no mock; the review's order (FIX B).
  4. **No victory sting on the SOLO end screen** (FIX B).
  6. **PLAYED = 2+ corners AND 4+ input changes** (the review's M2 floor).
- **Next:** FIX B (the look: M3 the HUD collision · S2 the day look · S4 · S11 · S12 · S13 · S14 · S15 · S20 · the solo sting · YOUR BEST from the ACCOUNT's best, not per device) · then THE COP CHASE (+ maybe JUMPS) with one fresh board.

## SIDEWAYS — FIX B, THE LOOK (Dec 9)
- **From THE REVIEW** (`docs/games/passes/sideways-review.md`): M3 · S2 · S4 · S11 · S12 · S13 · S14 · S15 · S20 + the solo sting + YOUR BEST from the account + the housekeeping. The pass: `docs/games/passes/sideways-fixb.md`.
- **The owner's picks:**
  1. **M3** — the centred callouts (GEAR UP · HOT / ON FIRE / NUCLEAR · PERFECT) move BELOW the corner score's block; the score is never hidden.
  2. **THE DAY LOOK** — no mock; the review's order: a bold painted kerb on the edge → the deck's tint + sheen (with each day sky) → the day effects.
  3. **S20** = a first-play hint: a run that ends in under ~5 s shows ONE calm line on the end screen ("HOLD THE SIDE YOU TURN TO") until the player has had a few runs past ~10 corners.
  4. **NO victory sting on the SOLO end screen** — the driving music carries on; a MATCH win keeps its sting.
  5. **YOUR BEST's gold line from the ACCOUNT's best** (any phone — the server's own v9 best), not per device; per device only as the fallback.
  6. The lab suite's 3 stale reds fixed to the game as it is; **THE NO SILENT WAITS** rule into CLAUDE.md.
- **Fix A: done** (7fefbf09) — the late road (stages 10 – 12) waits on the friends' feel; THE SIGNATURE logs for a week before any hold.
- **Next:** THE COP CHASE (+ maybe JUMPS — a questions round first), then ONE fresh board.

## SIDEWAYS — 7A: GHOST THUMB + JUMPS (Dec 9)
- **THE GHOST THUMB** (two players, live: "my car was automatically steering hard right and to counter it I have to do constant left steering"):
  THE INPUT keeps up to 4 thumbs (PID / PSIDE), the NEWEST speaks; a thumb is removed only by its pointerup / pointercancel. When iOS never
  delivers that lift, a stale RIGHT thumb stays forever (nothing else held → the car steers right; a left press wins only while held, then it
  falls back to the ghost); nothing clears it between runs; a 5th thumb overwrites slot 0. Also: the TWO THUMBS split guide (the white line at
  a run's start) — players read it as a bug. **The fix (first — a live bug):** `lostpointercapture` = a lift · THE TRUTH FROM THE GLASS (every
  touchstart / touchend / touchcancel reconciles with `e.touches`) · letGo() at every run's start + whenever a card / screen covers the stage ·
  a slot never overwritten silently · the split guide's ◀ LEFT · RIGHT ▶ reads clearly at real size in both looks (a guide, not a bug).
- **THE SCORE's DAY GLOW** (the owner: "whatever you think"): a SOFT DARK GLOW behind the corner number on the bright day roads — never a box /
  plate / pill; night unchanged.
- **JUMPS** (the owner's picks): from stage 3, AT MOST ONE a stage, straights only; a stage has a jump OR a cop chase, never both (7B). A glowing
  RAMP in ONE of the three lanes (seeded — neon chevrons at night, painted stripes by day) before a BROKEN GAP (~2 car-lengths, jagged edges +
  sparking rebar); both seen ≥ 1.5 s ahead (THE SEE LINE). FORGIVING: any part of the car on the ramp launches it; it flies STRAIGHT along the
  road (~1 s of airtime, the same every time); no steering in the air; lands → drifting again. MISSED = off the broken edge → falls → OUT
  "MISSED THE JUMP". NO traffic from the run-up to the landing. A clean jump = HOT STREAK +1 (look only) + the moment: the camera lifts, the
  car's shadow falls away below, a spark burst + a suspension bounce on landing. The score stays CORNERS. A match: the same jumps for everyone
  (the seed); ghosts fly them too. Sound: FREEFALL's whoosh on the launch, landing.mp3 (Pól, CC0) on touchdown (landing-b.mp3 behind
  `?landing=b`).
- **A NEW RULE SET v10** (jumps). The board is NOT reset now — 7B (THE COP CHASE) ends with ONE fresh board; until then v10 runs rank, older
  sets are paid, never ranked (as Fix A).
- The pass: `docs/games/passes/sideways-p7a.md`. **Next:** 7B — THE COP CHASE, then ONE fresh board.

## SIDEWAYS — 7B: THE COP CHASE (Dec 9)
- **7A: live (v10).** The owner: "I don't really like that camera pullback" → the jump's run-up camera move goes; the jump stays fair through
  THE LANE CALL (glowing arrows painted in the ramp's lane + a small JUMP marker at the screen's top edge over that lane) inside the normal
  drive camera. THE SEE LINE for a jump = the first ARROW in view (≥ 1.5 s before the ramp at every speed).
- **THE COP CHASE** (players asked for it; the owner's picks): from stage 3, when you pass a cop car it may light up (seeded — the same for
  everyone on the road; judged): a WHOOP, then the SIREN. AT MOST ONE chase a stage, and a stage has a chase OR a jump, never both (7A: a run's
  first eligible stage gets a jump, later stages one half the time — the chase uses stages without one). He's visible BEHIND you, lights
  flashing, + a red / blue glow along the screen's bottom edge that grows as he closes. He GAINS slowly all the time; each PERFECT + each NEAR
  MISS pushes him back; a barrier SCRAPE lets him jump closer. He CATCHES you = OUT "BUSTED". Reach the next bridge = he gives up: "ESCAPED!" +
  HOT STREAK +3; the score stays CORNERS. He drives THROUGH traffic (no crashes for him). FAIR: a decent driver escapes most chases, a
  first-timer struggles (THE SIM proves it); no chase starts in a gate's clear stretch or right before a hairpin. A match: the same cops light
  up for everyone, each player their own chase; ghosts' cops show faint. Sound: the whoop as he lights up, the siren loop during, the music
  ducks a little, the siren fades on an escape.
- **THE FRESH BOARD:** with THE COP CHASE in, the rules are final for now → rule set v11 and ONE FRESH BOARD (only v11 ranks; older rows
  hidden, never deleted; XP + streaks earned stay) — the way P6 did it.
- The pass: `docs/games/passes/sideways-p7b.md`.

## GLOW WORDS (Dec 8)
- **GLOW WORDS** (game id `glow`; never call it WORD HUNT — that's another app's name): a DAILY-ONLY word game. A 4×4 letter grid, 80 seconds,
  swipe through touching tiles (8 directions) to spell words of 3+ letters, no tile twice in a word. Everyone gets the same grid each day (THE
  DAILY SECRET). One run a day. THE SERVER JUDGES every word. Daily-only for now (a room / solo version later, Ben's call).
- **THE PAIR SCHEDULE:** GLOW WORDS shares COAST CLEAR's slot on fixed weekdays (THE ONE DAY LINE, 4 am Eastern): COAST CLEAR Mon · Wed · Fri ·
  Sun, GLOW WORDS Tue · Thu · Sat. The day's daily count never changes (THE GAUNTLET + PERFECT WEEK unchanged). The schedule turns on only when
  GLOW WORDS goes live (DAILY B).
- **WEEKLY BOARDS:** GLOW WORDS + COAST CLEAR each keep their OWN weekly board = the average of the best 3 days (not 5), ranked from 2 days
  played. Every other daily unchanged (best 5, ranked from 3). THE RACE unchanged.
- **KID-SAFE:** the word list is SCOWL (npm `wordlist-english`, American, common sizes only — credit it) minus a blocklist; a grid is RE-ROLLED
  until (a) no blocklisted word can be found in it, (b) it holds ≥ 60 words, (c) at least one word of 6+ letters. A rude word can never be found.
- **SCORE:** points by length — 3 or 4 letters 1 · 5 → 2 · 6 → 3 · 7 → 5 · 8+ → 11. The share card's ONE big number = POINTS, "N WORDS" the stat
  line. Never the grid or any word on a share / board.
- **DAILY POINTS:** relative to the day's grid — reaching 30 % of the grid's possible points = 100 (the shared capped curve: 10 + 90 × min(1,
  score / (0.3 × possible))^0.6); re-check after a week of real play.
- **DAILY BEST** = the highest score. Two collectible cards: THE LONG WORD (an 8+ letter word) and FORTY (40 words in one run) — the flags +
  catalog rows in DAILY A, the art in DAILY B.
- **INSTANT FEEDBACK:** the phone gets the day's valid words only as salted fingerprints (truncated hashes) for an instant green / red; the server
  re-judges every word, its path on the grid and the timing at FINISH. Honest limit: a word grid can be pasted into a solver — THE HOLD catches
  the obvious (too many words too fast), nothing more.
- **THE RULES CARD:** a "how to play" card on a player's first 3 visits; the 80-second clock (server START) begins only AFTER the player taps OK,
  never while the card is up; a "?" reopens it later. Built in DAILY B — DAILY A makes sure START is only ever called by that OK.
- **THE LOOK** (built in DAILY B): night = the neon sign shop (smoked-glass tiles, neon tube letters that buzz on, a neon tube along the swipe, a
  wrong word shorts out); day = the morning café table (cream ceramic tiles with pressed letters on a sunlit wooden table, a line of light along
  the swipe). Grok's kit is in Downloads\grok\word-hunt\ (fonts, textures, sounds, notes.txt with every licence).
- **A held day that /admin REJECTS:** the ticket says "NOT COUNTED TODAY" (not "YOUR SCORE IS BEING CHECKED").
- The pass: `docs/games/passes/glow-daily-a.md` (DAILY A — the game on the server + the run path; ships HIDDEN). Next: DAILY B (the screen, the
  look, the cards' art, the go-live + THE PAIR SCHEDULE on).

## GLOW WORDS — DAILY B (Dec 9)
- **THE NAME + MARK:** GLOW WORDS (game id `glow`; never WORD HUNT). The mark = a 2×2 of rounded tiles, a swipe bending through three (top-left →
  bottom-left → bottom-right, an end dot), no letters; night = a neon tube through dark glass, day = a line of light over cream tiles; the COAST
  CLEAR slot's green ink (the pair shares it). Approved mockup (Dec 9).
- **THE TITLE SIGN** (built in code, never an image): NIGHT = a real neon sign on the dark wall — "GLOW" green tube, "WORDS" pink tube, a small
  blue "DAILY", Tilt Neon, a thin mounting rail, the letters buzzing on one by one when the screen opens. DAY = a white enamel plaque on the pale
  wood — navy "GLOW", coral "WORDS", a small "DAILY", a thin border, a slow sun glint now and then. On the welcome screen big; in play a slim
  header beside the clock.
- **THE DAY LOOK = BRIGHT & AIRY** (the owner, Dec 9 — replaces the café-table day look): a pale white-washed oak table (Grok's Wood021, washed pale
  in code), white porcelain tiles (Grok's Marble015, brightened) with charcoal letters (Bungee), swiped tiles pale blue with a sky-blue line of
  light, a sky-blue timer bar. **THE NIGHT LOOK** = the neon sign shop: smoked-glass tiles on the dark wall (Grok's Concrete043A, kept dark), each
  letter a Tilt Neon tube — UNLIT tubes still visible as pale glass outlines, lit pink as the swipe crosses them — a pink neon tube drawn along
  the swipe beneath the letters, a green neon timer tube around the grid.
- **THE RULES CARD:** on a player's first 3 visits, before START: "HOW TO PLAY" — 1 SWIPE through letters that touch — sideways, up, down or
  diagonal. 2 3+ LETTERS a word; you can't use a tile twice in one word. 3 80 SECONDS — long words score big. A points line "3–4 LETTERS = 1
  POINT · 8+ LETTERS = 11", a big "OK · LET'S GO", the line "THE CLOCK STARTS WHEN YOU TAP OK". After 3 visits: a "?" reopens it; the welcome
  shows PLAY.
- **THE POINTS CAP:** 100 DAILY POINTS = 50 % of the day's possible points (was 30 % — the "great" bot maxed it); re-check after a week of real play.
- **THE BLOCKLIST, two tiers:** RE-ROLL only for the truly rude (profanity, slurs, sexual words — BLOCK_IN + the sexual / slur entries); MILD
  words (potty words, HELL, BRA, BUM, BUTT, PUKE, FART, LUST, drugs…) stay off the word list (never score) but may appear traceable on a grid.
  UNBLOCK the innocent: BREAST- (breaststroke, breastplate), NAKED, GROIN (as words).
- **THE CARDS** (THE LONG WORD, FORTY): earned + remembered from go-live; SHOWN only when their art lands (the owner draws it in a later pass —
  nothing earned is lost).
- **GO LIVE: Thursday Dec 10** (a GLOW WORDS day) — liveFrom = that day's line, so it switches on the moment this deploy lands, even after 4 am;
  the pair schedule switches on with it (COAST CLEAR Mon · Wed · Fri · Sun, GLOW WORDS Tue · Thu · Sat) and COAST CLEAR + GLOW WORDS weekly boards
  = best 3 from this week.
- **THE SLOT ORDER (Dec 10 — the owner):** GLOW WORDS sits in COAST CLEAR's exact place in the dailies' order (right under THE PASSWORD) on
  every screen — they share one slot (TODAY's tickets, SHARE TODAY, THIS WEEK, SCORES, THE GAUNTLET's meter, /admin).
- **THE DAY FONT (Dec 10 — the owner):** GLOW WORDS' day look uses RUBIK (ExtraBold 800) for every letter — the tiles, the word being built,
  the score / clock, the title plaque, the rules card, the end card — replacing Bungee. The night look keeps Tilt Neon.

## THE SMOKE FIX + JAYWALK FIX FIRST (Dec 10 — the owner; docs/harbor/passes/smoke-fix.md)
- **(Dec 10) THE HELD WINNER's JAYWALK fixture was RANDOM, not date-bound:** the seed comes from the clock (matchId), and the fixture's `want`
  checked only LANES (U0 > U1 > U2) while Call the Winner counts who is still in by TIME — on some courses the honest U1 is hit early and goes out
  BEFORE U2 (who stops at 12 lanes and waits for the blackout), so rem = 1 and the bonus ≠ callBonus(2). The fixture now also requires the END order
  the case needs, on a fixed test clock.
- **(Dec 10, the owner) THE SMOKE TUBE's true run:** an OUTAGE day (the site's fault) neither counts nor breaks it; a freeze / a win-back still break it.

## SIDEWAYS — THE LATE GAME, v12 (Dec 11)
- **WHY (the players, Dec 10):** "the difficulty stops increasing after 80 or so" (Bill, the top player) — true: after stage 9 each stage adds
  only +0.3 m/s; after stage 21 nothing changes. And the cop chase: "I like the effect but don't feel any pressure… I don't drive any
  differently when being chased" + "it would be super satisfying if they could crash into other traffic and explode behind you".
- **THE RAMP (v12):** stages 1 – 9 UNCHANGED (the learning curve is right). From stage 10: the traffic gap closes faster (`tg` toward ~42 by
  stage 15), pairs toward ~18 %, semis up, a few more hairpins + S-bends, the deck a touch narrower past stage 12. **BIG GEAR:** instead of
  +0.3 m/s every stage, a +1.0 m/s GEAR UP every 3rd stage past 9 (felt milestones ≈ 115 · 150 · 185 corners) — the same top speed, capped at
  40.5 m/s (bridges, readability, 60 fps). **NO CEILING:** past the last row the traffic keeps tightening slowly to a floor. **NOTHING UNFAIR:**
  always an open lane, THE SEE LINE + THE GAP RULE hold, no surprise cars.
- **THE LATE CHASE:** from stage 10 a chase in most stages, the cop closing a little faster each stage. Safe driving lets him gain.
- **THE SHAKE (Bill's idea, the owner said yes):** during a chase, a NEAR MISS lets the cop take your line — thread a gap close and he can slam
  into that car behind you: THE WRECK (a car-crash hit + a boom, sparks, the cop car tumbling off behind you), then ESCAPED as normal (+3
  streak, look only — no bonus). ONLY near misses during a chase can wreck him; the closer the pass, the better the chance (seeded,
  deterministic — the same for the judge). The score is still CORNERS.
- **TARGET (THE SIM):** the odds of ending a stage climb ~5 points a stage after 9 (v9 / v11: ~3); a great run ends ~150 – 200; the first-timer
  + decent curves through stage 9 unchanged; a great driver who never uses the shake still escapes most chases early but gets caught
  sometimes late; one who shakes well escapes more.
- **THE BOARD:** v12 is a fresh board `sideways-v12` (old rows hidden, never deleted — as 7B). Older rule sets are paid, never ranked. THE
  SIDEWAYS DAILY (not built yet) launches on v12.
- **KEEP CRASHED RUNS (the invisible-car hotfix's OPEN FOR BEN — the owner: YES):** every SIDEWAYS run's replay record kept 7 days, the owner
  can replay it in /admin.
- **CODE BUDGET:** SIDEWAYS is at its 620 KB budget — reuse the crash sparks / near-miss / chase code; never raise the budget again without
  the owner.

## THE SIDEWAYS DAILY (Dec 11)
The owner's decisions for SIDEWAYS' daily (DAILY A = the server + the run path, ships HIDDEN; DAILY B = the look, the ticket, the share, the
how-to, the go-live). The whole build: docs/sideways.md "THE DAILY" + docs/games/passes/sideways-daily-a.md.
- **THE SLOT:** SIDEWAYS becomes a daily that SHARES PRISM DROP's slot (THE DROP): **SIDEWAYS Mon · Wed · Fri** (`days` [1, 3, 5]), **THE DROP
  Tue · Thu · Sat · Sun** ([0, 2, 4, 6]) — OFFSET from the GLOW WORDS pair (GLOW Tue · Thu · Sat, COAST CLEAR Mon · Wed · Fri · Sun) so every
  day has one newer game. THE ONE DAY LINE (4 am Eastern). The day's daily count never changes (THE GAUNTLET + PERFECT WEEK unchanged).
- **THE PAIR SWITCH is per pair:** a pair = the rows sharing an `order` (and carrying `days`); each pair's `days` turn on when ITS newer member
  goes live. COAST CLEAR / GLOW WORDS unchanged. Until SIDEWAYS' daily goes live THE DROP runs every day.
- **SLOT + LOOK:** the SIDEWAYS ticket sits in THE DROP's spot in the dailies' order (THE DROP's `order` 3; the stable-sort tie — its row right
  under THE DROP's) with THE DROP's purple ticket ink (night #a77bff, day #6a3fd0) and SIDEWAYS' own mark (CHEVRONS).
- **WEEKLY BOARDS:** SIDEWAYS + THE DROP each = the average of the best 3 days, ranked from 2 — from SIDEWAYS' go-live week (THE DROP's earlier
  weeks keep 5 / 3).
- **THE DAILY:** the same course for everyone (a server-sealed seed — never computable from the date: the repo is public), the CURRENT rule set
  v12 (the ramp, traffic, semis, chases, THE SHAKE, jumps) — no daily-only mechanics. **3 TRIES**, the best counts. **SCORE = corners**;
  tie-break = more PERFECT corners, then posted first. A lock / app switch auto-pauses; it resumes with a 3 · 2 · 1 (THE HELD TRY in legs —
  FREEFALL's method). **THE HOLD** = the game's (600+ corners held → RELEASE; THE SIGNATURE logged only). **DAILY POINTS** = a capped curve set
  from v12 bot runs (a decent run ≈ 50, a great one near 100, floor 10). **THE ROOM WINS** = the dailies' rule: a real room game takes priority
  over a daily try (a FREE hold, the try resumes at the next START). **THE DAY COUNTS AT THE FIRST FINISHED TRY** (as JAYWALK / FREEFALL); a
  better later try raises score / points / lists / DAILY BEST only.
- **DAILY B (later):** share = the corners big + one stat line ("14 PERFECT · 2 COPS ESCAPED" or "BUSTED"), never the course; a how-to card on
  the first visits ("HOLD the side you turn to", OK starts the clock). Cards (collectibles): LATER, not now.
- **CODE BUDGET:** SIDEWAYS is 870 of its 970 KB (tests/integration/game-budget.json) — the daily reuses the shared daily kit; phone-side
  additions stay minimal (a lazy daily-run module, never in the cartridge's graph); never raise the budget without the owner.

## THE SIDEWAYS DAILY — DAILY B (Dec 11)
The owner's decisions for DAILY B (the look, the ticket, the share, the how-to, the go-live). The build: docs/sideways.md "THE DAILY" (DAILY B) +
docs/games/passes/sideways-daily-b.md.
- **GO-LIVE: Mon Dec 14 2026, THE ONE DAY LINE (4 am Eastern)** — `liveFrom: 'd20261214'` on the SIDEWAYS row; THE PAIR SCHEDULE for SIDEWAYS /
  THE DROP switches on with it (SIDEWAYS Mon · Wed · Fri, THE DROP Tue · Thu · Sat · Sun). A deploy before then changes nothing live.
- **THE TICKET:** in THE DROP's spot (order 3), THE DROP's purple ink (night #a77bff, day #6a3fd0), SIDEWAYS' CHEVRONS mark, the shared ticket's
  layout + states (play / tries left / done / held / NOT COUNTED TODAY), DAY + NIGHT.
- **THE END CARD (each try):** the corners BIG, "TRY 2 OF 3" + "YOUR BEST TODAY · 63", then one stat line (PERFECT · cops escaped, or BUSTED); a
  try that beats your best today → a gold NEW BEST line; the out cause as the game shows it; PLAY AGAIN = the next try (none left → DONE + the
  day's place when known). The game's own end-card style, DAY + NIGHT.
- **THE SHARE:** the corners as the one big number + ONE stat line ("14 PERFECT · 2 COPS ESCAPED" or "BUSTED"), the CHEVRONS mark, SIDEWAYS + the
  date — never the course, never the seed. THE BIG FIVE text-only rule + the 360-px readability rule. Its strip in SHARE TODAY. DAY + NIGHT.
- **THE HOW-TO:** on the first 2 visits, one picture (the car drifting between two thumb zones) + "HOLD the side you turn to" + OK; the clock / try
  starts ONLY after OK (as GLOW WORDS). No text wall.
- **Cards (collectibles):** LATER, not now.

## THE DAILIES — THE TICKET NAME IN ITS OWN COLOUR (Dec 12)
The owner's decision (the build: docs/progression.md "THE TICKET NAME IN ITS OWN COLOUR").
- On every daily ticket the GAME NAME prints in that ticket's own accent (its TICKET_INK — the colour of its border + ADMITTED stamp); the RESULT
  stays the big white line; the place / rank line stays dim. By day the name uses the ink DARKENED for text to ≥ 4.5 : 1 on the cream paper
  (DAILY FIX's PLAY-text rule); by night the bright ink (≥ 4.5 : 1 on the dark ticket). The ticket pop-up and SHARE TODAY's normal sections follow
  the same rule (THE BIG FIVE already does).

## JAYWALK — DAY SHADOWS BAKED + FAKE · THE TICKET NAMES' LAST TWO (Dec 12)
The owner's decisions (the build: docs/jaywalk.md "THE SHADOWS" + docs/games/passes/jaywalk-shadows.md; the tickets: docs/progression.md
"THE TICKET NAME IN ITS OWN COLOUR").
- **(Dec 12) DAY SHADOWS BAKED + FAKE** (the owner felt JAYWALK's day less responsive than night on his iPhone 16 Pro; a friend's newer phone felt
  fine): the real sun shadow pass (the scene drawn a second time every frame, top tier) is gone. Static props carry their own baked ground
  shadow (made once at load, drawn with the prop, matched to the run's sun angle — the look is locked per run); moving things (cars, trucks,
  trains, the Blackbird, the kid) get a soft stretched patch at the same angle. Contact shadows stay. Night unchanged. The lab's `&shadow=real`
  keeps the old pass for an A/B on the phone.
- **(Dec 12) TICKET-NAME COLOUR, THE LAST TWO** (the owner, via the dailies chat): THE BIG FIVE (5+ dailies on SHARE TODAY) and a daily's OWN card
  use the darkened day name colour (≥ 4.5 : 1 against the darkest part of the day sky); night unchanged.

## SIDEWAYS — THE LOCKDOWN CHECK (Dec 13)
The owner's decisions before THE SIDEWAYS DAILY goes live (Mon Dec 14, 4 am ET) — the build: docs/sideways.md "THE CHUNK CLOCK + MEMBER-ONLY
ROOMS" + docs/games/passes/sideways-lockdown-check.md.
- **An honest SIDEWAYS run is NEVER refused by THE CHUNK CLOCK** (THE LOCKDOWN PASS's bound on `rooms/{CODE}/sw/…/c/$i` + `dly/sideways/…/c/$i`):
  solo, room and daily — slow phones, pauses, refreshes and lost signal included. If the bound is too tight for an honest run, the bound moves
  (a new rules file + RE-PUBLISH), never the run.
- **SIDEWAYS rooms work member-only** (the join through the server — `/api/profile roomJoin`): create, join by the word or by the link, a friend's
  shared link, a rejoin after a refresh / a locked phone, a host change, a rematch.
- **The match E2E's red under load is fixed at its cause** — never a longer timeout, never a skip; green 3× in a row under the same load.

## THE BOUNCER (Dec 13–14)
The owner's decisions for a NEW game (the build: docs/bouncer.md; B1 — THE LAB: docs/games/passes/bouncer-b1.md). B1 answers ONE question before
anything else is built: is turning guests away / letting them in by a changing door rule FUN on an upright iPhone?
- **THE BOUNCER** — a DAILY game + a live ROOM match (game id `bouncer`). First person at the speakeasy's door at NIGHT (**NIGHT ONLY** — the game
  ignores THE GAME LOOK; a deliberate exception). You look OUT at a wet neon street; the line of guests comes up the street TOWARD you; the guest
  at the rope is BIG (~60 % of the screen height, cropped at the knees), the NEXT guest readable behind, further back simpler. A neon RULE SIGN at
  the top ("TONIGHT AT THE DOOR" + a big icon rule + 2–3 words, e.g. a cap + a check = CAPS GET IN) with a small mark for the day's HOUSE RULE.
  HUD: score + STREAK ×n (+ a drawn streak meter) top-left; 3 strike marks (filled = used, outline = left) + a thin speed bar top-right. No clock
  (endless).
- **INPUT:** tap the LEFT half = TURN AWAY (they shrug, walk off left); the RIGHT half = LET IN (the rope unclips, they walk past inside). Big
  forgiving halves, a faint ✕ / ✓ ghosted on each half + TURN AWAY / LET IN labels. A tap is allowed while the front guest is still walking up
  (rewards fast readers). Tap, not swipe.
- **A RUN:** endless, NO CAP, NO speed wall. The line speeds up fast at first, then flattens at the top so skill separates players. THREE STRIKES
  end it. A strike = a wrong call OR TOO SLOW (a guest left waiting at the rope past their window; the window shrinks with the speed). A wrong call
  pauses the line ~0.5 s on the buzzer so you see what you missed. Start BRISK (no slow tutorial stretch); the first rule change around guest 6–8.
- **RULE LAYERS:** 1 simple (CAPS GET IN · NO SUNGLASSES · GREEN WRISTBANDS ONLY) → 2 flips (the rule reverses) → 3 combined (icons joined by a
  drawn "+", worded POSITIVELY — "CAPS + SHADES GET IN"; never NOT-with-OR; the line slows for a couple of guests after a new combined rule) →
  4 pairs (two guests together: LET IN only if BOTH pass; a wrong call on a pair = ONE strike). The sign flickers ~0.5 s, then changes. Rule
  changes at UNEVEN gaps: 8–14 guests, coming faster late (5–9). Something NEW keeps arriving in a long run (minutes 2–4 must not be "the same,
  faster"): flips inside combined rules, pairs with a VIP among them, the troublemaker returning once, THE SIGN GOES DARK (play a few guests from
  memory).
- **TWISTS:** **VIP** — a GOLD cuff with a big drawn STAR always gets in, whatever the rule. **BANNED TONIGHT** — the troublemaker is shown ONCE
  for 2 s at the start of every try (never again during the run); defined by TWO big traits on DIFFERENT body areas (e.g. a bright mohawk + round
  glasses; never hidden by hoods / collars); only the jacket changes; turned away always, even when they match the rule; never before ~guest 15;
  may return once on long runs. **DECOYS** (a guest with ONE of the two traits) are judged by tonight's NORMAL rule (turning a decoy away when the
  rule says let in = a strike). Same troublemaker all day (the seed), all 3 tries. FAKE TICKET is CUT.
- **SCORE:** base points per right call RISE WITH THE SPEED TIER × the STREAK multiplier (builds while clean, a miss breaks it, CAPPED at ×4) + a
  bonus for the first right call after each rule change. Uncapped total; built to SPREAD players (the weekly race).
- **VARIETY (a YEAR of dailies):** each day's seed picks the guests, the rule order, the twists' timing, the ramp, the NIGHT'S WEATHER (DRIZZLE ·
  DOWNPOUR · FOG · AFTER THE RAIN), the PROP FAMILY (headwear night / hands night / jacket night… — the rules that day read those props) and ONE
  HOUSE RULE shown before the run + as the sign's mark all run: PAIRS ALL NIGHT · DOUBLE TROUBLE (two troublemakers) · SAME AS LAST (on probation —
  the lab decides) · SIGN GOES DARK · EARLY FLIP · VIP RUSH · DECOY NIGHT (only when BANNED is in play). Cut: OPPOSITE DAY, ONE STRIKE NIGHT. A
  compatibility table so a prop family never clashes with the house rule.
- **PROPS the rules read** (all BIG, readable at 390 pt in ~200 ms): ball cap · cowboy hat · big over-ear headphones · sunglasses (the NEON SHUTTER
  SHADES; always called "sunglasses") · leather jacket · hoodie (hood down) · Hawaiian shirt · tracksuit · glow sticks · umbrella (open) ·
  skateboard · balloon · boombox · phone (its screen lit; it drops out of the rules if it fails B2's readability test) · a parrot on the shoulder ·
  a held ticket · WRISTBAND CUFFS in colours, each colour with its own SHAPE (studded / striped / ridged / plain) · the gold VIP band with a star.
  Guests: MODERN + '80s, young adults, kid-friendly. NO 1920s.
- **HOW TO PLAY:** before the first-ever run a short picture card (halves, the sign, the VIP star, remember the troublemaker) with OK + a "Don't
  show again" box (remembered on the device); the same rules live in the site's How to play sheet.
- **THE DAILY (B3):** 3 TRIES a day, the BEST counts; alternates with HIGH RISE (HIGH RISE Sun · Mon · Wed · Fri, THE BOUNCER Tue · Thu · Sat); the
  shared DAILY POINTS + THE RACE; the SERVER JUDGES every run (seed + decisions → replay → score; THE HOLD flags a too-fast / too-uniform pattern as
  a review aid, not proof). **ROOM (B4):** everyone works the SAME line at once; each player taps at their own pace; the rule changes hit every
  phone at the same server moment; a live score strip (small, top HUD band — never over the sign or the rope guest; knocked-out players greyed with
  a 3 STRIKES mark); BEST SCORE wins. The engine must let B4 drive rule changes by the match clock instead of the guest count.
- **THE LOOK (B2, not now):** the guests = SEVEN Blender Studio characters (CC BY 4.0 — Snow, Rain, Victoria, Ellie, Rex, Jay, Phil) rendered
  OFFLINE in Blender at film quality with our neon lighting (magenta + cyan rim, warm door spill) into sprites; rule props drawn slightly bigger
  than life with a thin bright edge glow so they read first; a READABILITY TEST (every rule prop on every body at phone size, flashed ~¼ s) decides
  which props go on which body. The scene = Grok's layered kit with ambient moving pieces (rain, cars, lightning, signs, steam) that liven up as the
  run speeds up. The props = Grok's rounds 3 + 4 (GLBs). The rope, cuffs, glow sticks, VIP band and ticket are built in B2. All art in
  `C:\Users\benja\Downloads\grok\bouncer\` — raw files (incl. every Mixamo FBX) stay OUT of the public repo; every CC BY credit line goes on a
  credits screen. B1 uses NONE of it.
- **SOUND (B2):** Grok's pack (`round-3\sound\game` — WAV on iOS): "Space City" (CC0, 115 BPM) as the bed, sped / filtered up with the line; the
  rope clip, the calls, the streak hits, the sign buzz, the street. Works muted.
- Phone first (390 / 402 / 430 pt upright, unzoomed). NO PILLS. 60 fps on an iPhone; transform / opacity only in the DOM; zero garbage in the play
  loop.
- **THE PASSES:** B1 THE LAB (the engine, the sim, the grey-box lab page — `/bouncer-lab`) → B2 THE LOOK + THE SOUND → B3 THE DAILY → B4 THE ROOM.

### THE BOUNCER — B2a: THE GUESTS (Dec 14 — the owner's decisions; the pass: docs/games/passes/bouncer-b2a.md)
- **B1's OPEN FOR BEN, answered:** NO speed bonus — a fast call scores the same ("rewards fast readers" = you may tap early, and fast players
  already go further). SAME AS LAST keeps B1's tweak (the sign shows the last guest's prop) for now; the owner judges it in play. Pairs: KEEP.
- **B2 IS SPLIT:** **B2a THE GUESTS** (the seven guests + every prop rendered into sprites · the posts, rope + doorway · THE READABILITY TEST ·
  the lab plays with them) → **B2b THE STREET** (the living scene, the rule sign's neon art, effects, sound, three refine passes on screenshots).
- **THE GUESTS ARE RENDERED IN BLENDER** (installed on the beelink, free) at film quality — a NEW tool in the art pipeline, OFFLINE only (never
  on the site), like the three.js bake: raw art under `NS_ART_SRC\bouncer` (else the owner's `Downloads\grok\bouncer`), only the rendered sprites
  in git. Mixamo's raw files are royalty-free in games but may not be redistributed: they NEVER enter the repo.
- **THE CAST:** SEVEN Blender Studio guests — Snow, Rain, Victoria, Ellie, Rex, Jay, Phil (CC BY 4.0; the credit lines on the site's CREDITS).
  Variety = the props + hair / outfit / skin-tone variants. **THE READABILITY TEST decides which props go on which body** (a prop that does not
  read instantly on a body is made bigger / brighter / placed better, or that prop × body is BANNED from the line — one table in the engine;
  the phone drops out of the rules if it fails on most bodies).
- **THE MOVES** a guest has: WALK UP (front, looping) · IDLE at the rope · THE SHOW (raise the wrist → hold) · TURNED AWAY (the dismissive
  gesture → turn → walk off LEFT) · LET IN (a happy nod / small fist pump → walk past to the RIGHT into the bar). Tight frame counts; the game
  moves / scales / fades between them.
- **THE LIGHT = the target look** (`bouncer-ingame-mockup-v2.jpg`): a warm door-spill key from behind the camera, a MAGENTA rim on one side + a
  CYAN rim on the other, a dim night-blue world; AgX. THE RULE PROPS read FIRST (slightly bigger than life + a thin bright edge glow).
- **THE FRONT:** brass POSTS + a VELVET ROPE (built in Blender; the UNCLIP + the re-hook) and THE DOORWAY (brick jambs at both screen edges).
- **THE LAB** plays with the real guests in front of Grok's STILL street layers; the grey-box stays as `?grey`; `/bouncer-lab?read` = the owner's
  own readability test (a guest flashed ~¼ s, then "which rule prop?", a tally per prop × body).

### THE BOUNCER — B2a-FIX: FAIR TO JUDGE (Dec 14 — the owner's decisions after playing B2a on his iPhone; the pass: docs/games/passes/bouncer-b2a-fix1.md)
- **B2a-FIX IS SPLIT IN TWO:** **B2a-FIX 1 FAIR TO JUDGE** (the props body by body, nothing covers what you judge, the miss card, the timer,
  the sign's icons, the troublemaker) → **B2a-FIX 2 FEEL** (the NEW RULE moment, the core sounds, the memory fix). Then **B2b THE STREET**.
- **PROPS ARE SIZED + PLACED PER BODY** from that body's FACE / HEAD-WITHOUT-HAIR / HAND / WRIST — never from bounds that include hair.
  **REAL SIZE + a thin glow edge, never bigger** (this replaces B2a's "slightly bigger than life"). A prop that can't be made right on a
  body is BANNED on that body (THE BAN TABLE), never shipped wrong.
- **OUTFITS ARE OPAQUE.**
- **NOTHING COVERS WHAT YOU JUDGE:** the rope guest's (and a pair's) face + rule props are never overlapped by another guest and are fully
  inside the screen at 390 / 402 / 430.
- **PAIRS stand side by side with a clear gap** (a slightly smaller pair scale is fine).
- **BACK-QUEUE GUESTS stay behind, smaller, grey** (only the rope guest + the NEXT guest in colour, as B1 decided); their props never sit on
  or beside the rope guest.
- **THE MISS CARD** sits OFF the guest, RINGS the deciding prop on the guest and names the RIGHT CALL ("NO COWBOY HAT → TURN AWAY", "GREEN
  WRISTBAND → LET IN"); its text is fixed at the moment of the miss.
- **THE RULE IS FROZEN WHILE A MISS CARD IS UP**; a scheduled change waits until it clears.
- **A VISIBLE PER-GUEST TIMER.**
- **THE TROUBLEMAKER:** no face paint; real-size traits that read at a glance.
- **"A PAIR: BOTH MUST PASS"** is a foil text line, no box, never gold.
- **EVERY BOUNCER PASS copies its review sheets + shots to `C:\Users\benja\Downloads\NEON\bouncer-shots\<pass>\`.**

### THE BOUNCER — B2a-FIX 2: THE SHIFT (Dec 14 — the owner's decisions after playing B2a-FIX 1 on his iPhone; the pass: docs/games/passes/bouncer-b2a-fix2.md)
Why: he could not play it — not enough time to see; the rule changed right as he tapped and was always the opposite of before ("skateboard,
no skateboard — you got that one wrong, and you can't even tell"); the wristband sometimes barely visible; "CAPS" — cowboy hats too? (A
guest's window was 2.00 s, 1.42 s from guest 6, 1.13 s from 14, 0.95 s from 24, 0.60 s from 104; a rule change a 0.5 s flicker while the
line kept moving.) This pass makes the game FAIR TO LEARN. It is a rule change: the engine's log version goes up.
- **THE SHIFT CLOCK replaces the per-guest window** (no more TOO SLOW). A run starts with 60 s on the clock · a right call +1 s (a pair +2 s) ·
  a wrong call = a strike AND −5 s · THREE STRIKES or the clock at 0 ends it. The clock runs ONLY while a guest (or a pair) stands at the
  rope, callable — never while the line walks, never during a rule change or a miss card. The hidden 30:00 ceiling stays.
- **A RULE CHANGE IS ITS OWN BEAT:** the line empties (nobody at the rope), the sign goes dark, THE NEW RULE stands big in the middle of the
  screen ~1.5 s, taps do nothing, the clock is frozen; then the sign lights with it and the next guest walks up. Never mid-guest, never under
  a tap. (Its sound + full flare: B2a-FIX 3.)
- **A MISS stops the game ~1.5 s** (clock frozen, taps ignored): the miss card under the sign + the ring on the deciding prop, then the line
  goes on.
- **RULE CHANGES:** the first after 10–12 guests; then every 10–15; late every 7–11 (never fewer than 7 guests between two changes).
- **NO STRAIGHT OPPOSITE EARLY:** before guest 40 a change goes to a DIFFERENT prop or a different polarity of a different prop (COWBOY HATS
  GET IN → NO BALL CAPS), never X GET IN ↔ NO X. From guest 40 the straight opposite may come, and its sign says FLIPPED in big letters for
  that change. The EARLY FLIP house rule is dropped (never picked for a day).
- **A GENTLE FIRST MINUTE:** the first 20 guests see single rules only — no pairs, no combined rules, no SAME AS LAST, no dark sign, no decoys,
  no VIPs. The troublemaker's first visit is guest 25 or later (the BANNED TONIGHT flash at the start stays). PAIRS ALL NIGHT starts its pairs
  at guest 20.
- **WRISTBANDS:** four colours — RED, YELLOW, GREEN, BLUE (pink + orange are gone: the street's own neon is pink / purple) — bright NEON bands
  that glow in their own colour, a little thicker than real life, each keeping a pattern (dots · stripes · checks · plain). On a night whose
  rule reads wristbands (and for tickets), the guest PRESENTS it: the wrist lifted toward the bouncer, band facing the camera; a ticket held
  up the same way.
- **EXACT SIGN WORDS:** one word, one thing, matching its picture — BALL CAPS (never "CAPS"), COWBOY HATS, HEADPHONES, SUNGLASSES … No word
  that could cover more than one prop.
- **NOTHING THAT PASSES FOR THE RULE:** on a night whose rules can read sunglasses, round glasses never appear (trait or decoy). A guest
  carries AT MOST ONE extra thing tonight's rules don't read, never a look-alike of a rule prop.
- **THE LINE MOVES CLEAN:** a guest who leaves is gone in ~0.25 s (fast + fade, never passing in front of the next guest); the next guest
  walks up only when the way is clear.
- **THE CLOCK'S HOME:** a big, clear number at the top centre of the HUD (seconds; under 10 s it pulses red); +1 / +2 flash green, −5 flashes
  red beside it. Never a pill. The rope's glow is decoration only (the per-guest drain is gone).
- **THE BAR:** a first-time player gets through their first 20 guests without feeling cheated (proved by the bots + the fresh-eyes reviewer).
- **Roadmap:** B2a-FIX 3 FEEL (the core sounds, the rule change's sound + flare, the memory fix to ≤ ~120 MB decoded) → B2b THE STREET → B3 the
  daily → B4 the room → B5.
- **Every BOUNCER pass copies its review sheets + shots to `C:\Users\benja\Downloads\NEON\bouncer-shots\<pass>\`.**

### THE BOUNCER — THE PACKAGE, PART 1: SOUND, MUSIC, THE STREAK, SWIPE (Dec 14 — the owner's decisions after playing B2a-FIX 2 on his iPhone; the pass: docs/games/passes/bouncer-package-1.md)
Why: "better than before, still kind of buggy … I like the way this game looks. I just don't know if it'll be fun." He can't judge fun in
silence with guests who don't react. His notes: the gold wristband / tickets are hard to see; the troublemaker disappears too quick at the
start; "the hand goes through the skateboard — it doesn't show it at all".
- **B2a-FIX 3 becomes THE PACKAGE, in two parts:** **PART 1** sound, music, the streak feel, swipe, the troublemaker card, fixes ·
  **PART 2** the guest reactions (let in: a cheer / fist pump, then through the door · turned away: a short argue (the round-3 taunt
  clip) then storms off · the troublemaker caught: a big BUSTED, hands up) — keyed in Blender by Claude Code; Mixamo clips later only if
  they look stiff. The owner judges fun after part 2. The memory fix (≤ ~120 MB decoded) moves to B2b.
- **SWIPE:** swipe RIGHT = LET IN, LEFT = TURN AWAY (the same sides as the buttons); the guest follows the finger a little and tilts; past
  the threshold the call commits, short of it the guest snaps back. A tap on a side still calls. Calls are unchanged for the engine.
- **THE TROUBLEMAKER'S CARD** at the start stays until the player taps "GOT HIM" (min 1.5 s); the clock and the line start only after the
  tap. Still a pure memory test after that: no reminder during the night. Letting him in shows the miss card WITH his picture from the
  start ("BANNED TONIGHT").
- **RULE CHANGES before guest 40 keep the same KIND of rule:** ONLY → ONLY, NO → NO (a different prop). A switch of kind only from guest
  40, like FLIPPED.
- **THE MUSIC** is the night bed (round 3's "Space City"), heard as if through the club door: muffled (low-passed, quiet) at streak ×1,
  opening up and getting louder with each streak level, knocked back to muffled on a strike. A rule change and time-up duck it.
- **THE STREAK YOU FEEL:** each streak level up → a streak sting, the rope glows hotter, the crowd gets louder; a strike → the thud, the
  music drops back, the rope's glow dies down.
- **Sound is polish:** the game plays the same silent; the site-wide mute is respected; iOS plays it (AAC .m4a from the WAVs; never
  .ogg-only).
- **Reaction / swipe / sound never change the engine's calls, clock or replay.**

### THE PASSWORD TIE-BREAK (Ben, Dec 15 — a small fix pass; the pass: docs/games/passes/password-tiebreak.md)
Why: a player (Dec 14) — on EVERYONE · TODAY 9 guesses @ 4:14 played first ranked above 9 guesses @ 3:09.
- **THE PASSWORD TIE-BREAK:** a tie on THE PASSWORD's score goes to the FASTER RUN — the server's own run time (its start stamp → its finish
  stamp, never a time the phone claims), then the earlier finish of the day, then the pid. One order everywhere the daily shows a place:
  EVERYONE · TODAY, YOUR TABLE, SHOW ALL, the ticket's place.
- **THE PENTHOUSE keeps sharing its prize on a tie** (a prize, not a place).

### THE PLAYERS' PASS — the dailies (Ben, Dec 15 — players asked; the pass: docs/games/passes/players-pass.md)
- **THE POINTS BREAKDOWN:** tap any row in THE RACE (THIS WEEK and THE BOARD's RACE tab — yours too) → a sheet with that player's week by
  game. THE RACE drops whole DAYS (the best 5 day totals of 7), never single games, so the sheet shows: each daily's points over the WHOLE
  week, a Mon–Sun strip of the day totals with the dropped days dimmed, a "LOWEST DAYS DROPPED −N" line, then the TOTAL = THE RACE's
  number. The server sends every number; the phone computes nothing.
- **"· FRIEND" comes off every dailies board** (the card marks nothing; the FRIENDS box is how you find friends).
- **THE PASSWORD's rows show the run time on EVERY row:** "9 GUESSES · 3:09" (not only on ties) — it says why a tie is ordered.
- **COAST CLEAR's tie-break = the EXACT run time** (the server's), then the earlier finish, then the pid — whole seconds tie too often.
- **A new player shows on EVERYONE from their FIRST counted daily** (the code already does this; the docs said the third: the docs fixed).

### THE SERVER-REVIEW PASS — the dailies' items from THE SERVER REVIEW (Ben, Dec 15 — D3 · D5 · D6 + a seventh daily; the pass: docs/games/passes/server-review-dailies.md)
- **THE PASSWORD + COAST CLEAR get THE HOLD:** a result no honest run makes goes to the HELD LIST (released or rejected in /admin like every
  other held day). The bars are measured from real data, set so an honest run almost never trips them.
- **A NON-COUNTING profile (a same-day account) gets its marks but never the day's word / board until the day is over.**
- **The share card:** a player's day has ONE code, always; /admin can remove all of a player's cards and block their uploads in one tap.
- **GLOW WORDS:** a run's stored node is bounded.
- **The phone's counts (the dock count, the GAUNTLET meter, SHARE TODAY) follow the day's own list of dailies, never a fixed six.**

### JAYWALK — THE LOCKDOWN: THE SERVER REVIEW's JAYWALK ITEMS (Ben, Dec 15 — B4 · C2 · C3 · C4 · D6; the review: Downloads\NEON\reviews\review-dec12.md; the pass: docs/games/passes/jaywalk-lockdown.md)
- **B4 THE LOCK → 35 min for JAYWALK** (past THE CEILING's 30:00): the host may delete a JAYWALK match's proof tree only once its stamp is
  35 minutes old (the rules + `room-logic.js#proofUnlocked`), and **a match id can be stamped only once** (the room remembers the ids, not
  only a count) — a host can never wipe a rival's live run and re-play the same match alone.
- **C2** JAYWALK's chunk rule gets the "not after the end" clause the other three proof games have.
- **C3** THE CHUNK CEILING on the solo path (`verifyNode`) too — the same ceiling the match path uses.
- **C4** "still live" is read from THE SERVER's REPLAY of the rival's chunks (an idle kid is caught by the blackout within seconds), never
  from chunk times alone — a rival sending keep-alive chunks is out; the podium settles.
- **D6** the daily try's write bound: chunks per try + bytes per chunk, from the biggest honest try measured (THE CEILING, the sharpest
  human-like bot, a dense-hop run) + a margin — refused at the server and in the rules (GLOW WORDS' pattern).
- **The hard line:** an honest player is never refused — a slow phone, a locked phone that wakes, a 30:00 run — proven on real pages.

### JAYWALK — THE TALL SCREEN: NO BLACK BAND IN THE HOME-SCREEN APP (Ben, Dec 15; the pass: docs/games/passes/jaywalk-tall.md)
- (Dec 15) THE TALL SCREEN (the owner's iPhone 16 Pro, the HOME-SCREEN APP, night, Dec 15): the bottom ~20 % of the screen is FLAT BLACK
  below a HARD EDGE under the fog, and it stays all run (not only at the start). SEASONS 2's bottom-band fix was checked at 390×844 /
  430×932 / 375×667, not at the standalone app's full height. Fixed: ground under the whole screen on every phone height, the blackout a
  soft fade.
- **The hard lines:** a VIEW fix only (no course, hit, tuning, proof or server change; replay = live); the camera's angle, zoom and the kid's
  place on screen stay as players know them; the blackout stays a clear "keep moving" warning — a soft fade, never a hard black slab.

### SIDEWAYS — THE HOLD + THE CAP (Dec 16 — THE SERVER REVIEW's B3 + D6; the review: Downloads\NEON\reviews\review-dec12.md; the pass: docs/games/passes/sideways-hold-cap.md)
- **B3 — THE SIGNATURE HOLDS:** a run THE SIGNATURE flags (solo, room or a daily try) goes to THE HOLD — it doesn't count (no board, no XP
  rank, no daily place / points) until the owner RELEASEs it at /admin; REJECT drops it. The same HELD LIST + /admin rows as JAYWALK / HIGH
  RISE / FREEFALL. The 600+ corner hold stays. Before enforcing, THE SIGNATURE is measured against the real players' logged runs (swsig/ —
  logged since Dec 9) + the bots; it must not hold honest play (the old 50 % PERFECT hold held Bill's honest 142 — never again).
- **B3 — the bot (`js/games/sideways/bot.js`) is never served to live pages** — test / lab pages only.
- **D6 — THE CAP:** the SIDEWAYS daily proof node gets a WRITE BOUND (chunks per try + characters per chunk) in the server AND
  database.rules.json, set from the biggest honest try + a margin — at least the chunks for ~1,000 corners (past THE HOLD's 600 so a held run
  can still be stored + released), never the old 10,000. Over the bound = refused. The room node `rooms/{CODE}/sw` gets the same bound if it
  has none.

### FREEFALL — THE TWO REDS + THE CAP (Dec 16 — the Dec 15 inbox entry + THE SERVER REVIEW's D6; the review: Downloads\NEON\reviews\review-dec12.md; the pass: docs/games/passes/freefall-reds-cap.md)
- **NO RED IS EVER CARRIED:** a red test is fixed at its real cause, never re-run, skipped or loosened (the owner, Dec 10) — the two
  intermittent e2e-freefall-match reds ([3 host change] the new host's podium · [D fix b] S15) are this pass's Group 0.
- **D6 — FREEFALL's proof write bound:** chunks per run + characters per chunk are capped at the server AND in database.rules.json, for the
  DAILY proof legs and the MATCH proof node (rooms/{CODE}/ff/{match}/{uid}) alike; the cap comes from the 30:00 SAFETY CEILING at WORST-CASE
  honest input (a finger moving every tick) + a margin — never from typical runs, so the longest legal run always fits; anything over is refused.
- **THE CAP STOPS NEW WRITES ONLY:** a run already stored before this pass (kept 7 days) replays exactly as before — RECOUNT DAILY RUNS, THE
  AVERAGE, the RELEASE of a HELD day, a room's podium — never refused after the fact.

### FREEFALL — THE WAKE WITHOUT FRAMES (Dec 16 — the inbox entry "A MATCH PAGE THAT GETS NO FRAMES NEVER ENDS ITS RUN"; THE LID PASS's evidence; the pass: docs/games/passes/freefall-wake.md)
- **THE CLOCK IS THE TRUTH, FRAMES OR NOT:** on wake (visible again), FREEFALL's run catches up to the match clock at once, whether or not the
  browser draws a frame: the run steps forward from a timer when no frame comes, and a slept run that the clock says is out is OUT at once
  (S15) — never "still falling" while the page waits for frames. View + timing only; the rules / judge / REPLAY = LIVE unchanged.

### SIDEWAYS — THE RED CLOUD (Dec 16 — the inbox entry "the cloud's smoke red on FREEFALL — THE WAKE WITHOUT FRAMES's push (53416810)"; the pass: docs/games/passes/sideways-red-cloud.md)
- **A PHONE WITH NO WebGL ALWAYS FOLLOWS ITS HOST from SIDEWAYS back to the room:** a phone that can not draw the game never holds the room's
  move (THE RUN HOLD) with a run it can never drive; the cause is named + fixed, never a longer wait, a retry or a skipped check.
- **NO RED IS EVER CARRIED:** reproduced locally first (a guest launched without WebGL), then proven 20 / 20 + the normal smoke + SIDEWAYS's
  match E2E; a permanent test keeps the no-WebGL guest's return to the room in the cloud's run.

### SIDEWAYS — THE DISTRICTS (Dec 16) (look only + THE TUNNEL CITY + THE SOFT LIGHTS — the owner's brief; the pass: docs/games/passes/sideways-districts.md)
- **LOOK ONLY:** the road, traffic, speed, scoring, the engine + the judge are UNTOUCHED — rule set v12, every existing replay identical, no
  board reset, the daily untouched. **THE FAIRNESS RULE:** the road, the cars, the barrier + the lane markings keep their colours +
  readability in EVERY district — only the sky, skyline, fog, roadside + the light play change; no district may ever make traffic harder to read.
- **THE ORDER (by stage, ~10 corners a stage):** DOWNTOWN (stages 1–5, today's city) → THE DOCKS (6–10: cranes, stacked containers, glowing
  water) → THE DESERT HIGHWAY (11–15: mesas, a big moon by night / a hot sun by day) → THE STORM (16–20: rain streaks, slow lightning) →
  THE TUNNEL CITY (21+, THE FINAL DISTRICT: no loop back — a run past it stays inside, its light colours shifting each stage). It matches the
  difficulty: the chase peaks in the Desert (stage 14), the top speed in the Storm (18), the traffic in the Tunnel City (26).
- **THE MOMENT:** each change happens on a GEAR UP bridge (the doorway): the district's name big (GEAR UP's text style — "THE DOCKS"), the
  sky + fog crossfading to the new look; nothing slows down.
- **THE TUNNEL CITY (the showpiece — only the best players see it):** a GRAND ENTRANCE at stage 21 (the road dives into a huge glowing
  portal mouth, the name + a light flare); NEON RINGS racing past overhead; light strips along the walls pulsing gently to the music's beat,
  their colour shifting each stage; the player's headlights + the cop's red / blue lighting the walls; a short TUNNEL ECHO on the engine +
  siren while inside; WINDOWS TO THE CITY — the wall opening for a second onto the neon skyline. **NO STROBING:** every pulse slow + smooth.
- **BRAGGING:** the end card gets one line "REACHED THE DESERT" (the furthest district); the share carries it inside THE BIG FIVE's
  one-stat-line rule (e.g. folded into the stat line) — the pass names the call.
- **THE SOFT LIGHTS (the owner, Dec 16: "they're cut off like by a horizontal line — it needs to diffuse more"):** the cop's red / blue
  light-bar glows + their road spill, and the night headlight beams, end in hard lines (cars.js LAMP_F: the beam is brightest at its quad's
  near edge, so it starts as a line; the flat glow quads are cut where they meet the car body / road / barrier). Every light fades to
  nothing at ALL its edges and is never clipped by what it touches (additive, no depth cut), with a soft second halo so it blooms —
  night = a big soft bloom, day = subtle. THE CLOSING GLOW (the screen's bottom edge) checked on screen too.
- **ASSETS:** the skies are Grok's (Downloads\NEON\sideways-districts\, credits.txt) — Poly Haven + ambientCG, CC0; the rain "Ambience,
  Rain, Heavy, A.wav" by InspectorJ (www.jshaw.co.uk) of Freesound.org, CC BY 4.0 — credited. NEVER an .exr or a backup sky in the repo
  (646 MB) — only the chosen .jpg skies, cropped to what an upright phone shows (the horizon + up), sized like today's skies, encoded as
  .webp like them.

### FREEFALL — MAGMA A: OVERDRIVE + CRUMBLING FLOORS (Dec 16 — the rules pass; the owner's brief; the pass: docs/games/passes/freefall-magma-a.md)
- **A NEW RULE SET 'magma'** becomes RULES_DEFAULT for solo, matches and the House AT DEPLOY. 'deep' and 'classic' stay exactly as they
  are — every old run, proof, ghost and board row replays on its own set; NO board reset. Matches already running keep their set.
- **THE DAILY CUTOVER (the dailies chat, Dec 16):** the FREEFALL DAILY stays 'deep' until MON DEC 21, 4 am New York (the week line), then
  plays 'magma'. A week's RACE + weekly boards never mix 'deep' and 'magma' days. ONE exported cutover constant (the moment) that the
  dailies' rescore pass keys on. A daily try names its set at its START — the server decides, never the client.
- **js/core/daily-points.js is NOT touched by this pass** — the dailies chat re-tunes FREEFALL's points in its own pass right after MAGMA A
  (both before Dec 21, 4 am NY).
- **OVERDRIVE:** earned by falling 10 FLOORS WITHOUT A BOUNCE (blazes count as clean). A visible chain build-up from 7 (7… 8… 9…). At 10:
  EVERYTHING FREEZES for 1 s (the tower, the sparks, the darkness, the ghosts — in a match only on that player's screen; the player's
  darkness pauses too) while the ball, staying put, charges PLASMA BLUE (glow, crackling arcs, a shake / pulse, the rising charge sound).
  Then THE ARC-FLASH release (a blue-white flash + an expanding ring of arcs + the release sound) → the ball SLAMS down exactly 5 FLOORS in
  ~1 s (gaps or red — it smashes through), shards + a camera kick → control back. The slice under the ball after the slam is NEVER red (the
  floor-201 blind-landing rule). The tower never snaps (it resumes from where it froze). The count resets after an Overdrive. Plasma blue
  clearly brighter than any cyan in the game (day ghosts, the harbor) — the arcs carry it. From floor 1, in every mode playing 'magma'.
  The trigger stays FIXED at 10 (Ben, from his own play; adjustable later).
- **CRUMBLING FLOORS:** EVERY floor past floor 250 crumbles on its 2nd bounce. After bounce 1 it glows cracked (amber cracks — never red;
  you see it coming). On bounce 2 it crumbles (shards + one of the two crumble sounds, alternating) and the ball drops BLIND onto whatever is
  below — it CAN be red (no safe-landing rule for crumbles).
- **A ONE-TIME "WHAT'S NEW" POP-UP** the first time a player opens FREEFALL after the update: OVERDRIVE ONLY (how to earn it + what it does,
  short, readable at real iPhone size, one dismiss button). NOTHING about floor 250, the Magma Core or crumbling floors. HOW TO PLAY also
  gains OVERDRIVE (one short entry).
- **SOUNDS (Grok-made, Ben-approved, no credit needed):** overdrive-charge, overdrive-release, crumble + crumble-backup (alternate). Plain
  swappable files — Ben may replace them later.
- **MAGMA B (the next pass, look only, no rules change):** the Magma Core walls + obsidian floors from 250, the seabed-crack breakthrough,
  the magma rumble (plays only in the HEAR THE HARBOR sound state).

### FREEFALL — MAGMA B: THE MAGMA CORE + THE 3-BOUNCE CRUMBLE + THE WHAT'S NEW UPGRADE (Dec 17 — the owner's brief; the pass: docs/games/passes/freefall-magma-b.md)
- **CRUMBLE CHANGE (Ben):** past floor 250 a floor takes THREE bounces — bounce 1 = it cracks · bounce 2 = it cracks MORE (wider, brighter
  amber, a pulse) · bounce 3 = it breaks → the BLIND drop stays (it can land on red). Not a cheat: the drop is blind, the floors past 250 are
  mostly red, and the darkness keeps chasing. (This replaces MAGMA A's "MAGMA B = look only, no rules change" line.)
- **A NEW RULE SET, never a change to 'magma' in place (the dailies chat, Dec 17):** every MAGMA A 'magma' run replays exactly as played.
  The new set becomes RULES_DEFAULT for solo / matches / the bots at deploy; matches whose first GO came before this deploy keep their set;
  the DAILY stays 'deep' until MAGMA_DAILY_AT (Mon Dec 21, 4 am NY) and from then plays the NEW set ('magma' is never a daily's set).
- **THE MAGMA CORE = floor 250 onward (endless), both looks.** Walls: Grok's ff-magma-night.png / ff-magma-day.png (Ben-approved). Floors:
  OBSIDIAN (black glass) with DIM, thin amber veins as the base look; lava glow below / embers rising. RED stays the only red (shape +
  chevrons + pulse; the greyscale test passes). The crumble cracks must read UNMISTAKABLY against the base veins at real iPhone size and in
  greyscale (bright, wide, pulsing vs dim, thin).
- **THE BREAKTHROUGH at 250 (visual only — no rule, no pause, no change to the run):** the seabed cracks open under the ball → shards → the
  camera drops into the magma chamber, embers rising; the seabed-crack sound. Once per run.
- **THE MAGMA RUMBLE:** plays ONLY in the HEAR THE HARBOR sound state (music off, beds on — SOUND_TABLE 'music'), as a bed from floor 250 on;
  never with MUSIC ON, never with ALL OFF.
- **WHAT'S NEW upgrade (Ben):** header "UPDATED · DEC 17" (a constant) + a HERO = a ~3 s loop drawn by the game itself (the real ball
  charging plasma blue → arc-flash → slams through floors → loop), lazy-loaded with the sheet, 60 fps, stops when closed, one still frame
  under prefers-reduced-motion. Short text; still NOTHING about 250 / the Magma Core / crumbling. Bump its update id so it shows once more.
  The sheet becomes REUSABLE (game, date, title, lines, optional hero; seen per game + update id) — FREEFALL is its first user.
- The night Overdrive glow stays as MAGMA A made it (Ben checked it on his phone).
- The daily's 100 mark stays at 210 floors (the dailies chat); B does not touch js/core/daily-points.js.

### THE RESCORE — the dailies' points re-set from real runs + the points sheet's "out of" + TAP A DAY (Dec 17 — the owner's brief, Dec 16: "a quick fix now, fine-tune in a month or two"; the pass: docs/games/passes/rescore.md)
- **THE RESCORE:** every daily's points re-set so a TYPICAL run earns about 65–70 and only a rare great run reaches 100. Capped at 100, 10 for
  any played day, a better run never fewer points. **Switches on at the week line, Mon Dec 21, 4 am NY** (the streak day d20261221): a day
  before it keeps the OLD curve forever — stored points, RECOUNT, a released held day, the backfill: all by the DAY's date. Re-check planned
  mid-January; a daily whose RULES change later gets its marks re-checked in that pass, switching at the next Monday.
- **Ben's starting numbers** (the pass checks each against the real runs and moves one ONLY if it is clearly out of line, and says why):
  · THE PASSWORD: both doors in 4 or 5 guesses = 100, then −10 a guess (6 = 90 · 7 = 80 · 8 = 70 · 9 = 60 · 10 = 50 · 11 = 40 · 12 = 30);
    first door only, then locked out = 25 down to 15 (by the first door's guesses); locked out at the first door = 10.
  · COAST CLEAR: 1:20 or faster = 100 · 1:45 = 92 · 2:00 = 85 · 3:00 = 75 · 4:00 = 65 · 5:00 = 57 · 6:00 = 50 · 7:00 = 40 · 10:00 and
    slower = 30 (any clear ≥ 30); CAUGHT = 10–25 by how much of the harbor was opened (if real clears beat 1:20 often, 100 moves toward 1:10).
  · JAYWALK: 300 lanes = 100 · 250 = 83 · 200 = 67 · 150 = 50 · 100 = 25 · 50 = 18 · 0 = 10 (straight lines between).
  · HIGH RISE: 200 floors = 100 · 175 = 86 · 150 = 73 · 125 = 59 · 100 = 45 · 50 = 25 · 0 = 10.
  · FREEFALL: 210 floors = 100 · 180 ≈ 75 · 150 ≈ 55 · 100 ≈ 30 · 0 = 10 — 3 tries a day; MAGMA B's bots on 'magma2' (the daily from Dec 21):
    Overdrive + the crumble add ~0 floors (human-paced best of 3: median 170, p90 198) → 210 STAYS.
  · PRISM DROP (THE DROP): from the REAL runs — 100 just above the group's best real runs ("3 minutes is an absolute struggle"; expect
    ~3:30–4:00), NEVER the 8:00 end.
  · SIDEWAYS + GLOW WORDS: from the real runs, the same rule (typical ≈ 65–70, a rare great run = 100). GLOW keeps scoring against each day's
    grid — THE CAP re-check.
- **THE POINTS SHEET's "OUT OF"** (from Dec 21's week only — never on a week scored with the old curves): the week view's game rows read
  "259 / 300" (the max = 100 × the days that daily has been live so far this week, today included; a daily not live yet this week = "—", no
  max); TAP A DAY reads each game "/ 100" and the day's total "/ N" (N = 100 × that day's dailies — the day's own list, never a fixed 600).
  The week TOTAL and the Mon–Sun boxes stay as they are. The "/ max" smaller + dimmer than the number. The server sends every max.
- **TAP A DAY:** on the points sheet a day box tapped → the game rows show that day's points per game ("—" = not played that day), the box
  lit; the bottom line reads "MONDAY 312" (+ " · DROPPED" on a dropped day) instead of the drop line + the week total; the same day again or
  "BACK TO WEEK" returns. Days not played / future days are not tappable. The server sends every day's breakdown with the sheet (no load on a tap).
- **A same-day profile whose run trips a hold reads COUNTS FROM TOMORROW**, never YOUR SCORE IS BEING CHECKED (no held row written for it).
- **THE RESCORE answers (Ben, Dec 17 — the follow-up; docs/games/passes/rescore.md "FOLLOW-UP"):** THE PASSWORD −8 a guess (not −10): both
  doors in 4 or 5 = 100 · 6 = 92 · 7 = 84 · 8 = 76 · 9 = 68 · 10 = 60 · 11 = 52 · 12 = 44; first door only then locked out = 25 down to 15;
  locked out at the first door = 10 (both stay below 44). FREEFALL 150 floors = 62 and 180 = 80 (210 = 100 · 100 ≈ 30 · 0 = 10, the straight
  lines re-fit through them). THE DROP keeps 100 at 3:00. HIGH RISE keeps the pass's marks. The d20261221 switch + every old day unchanged.

## HIGH RISE — THE SECURITY PASS (Dec 17 — the owner; D1 + D6 of THE SERVER REVIEW, Downloads\NEON\reviews\review-dec12.md; the pass log: docs/games/passes/highrise-security.md)
- **THE UN-MISS IS CLOSED (THE SERVER REVIEW D1, Dec 12):** a miss the phone saw must stand. A hold / resume is never an undo. HIGH RISE takes
  FREEFALL's PAUSE GAP rule: a hold counts only when the phone logged it and that chunk (with every move before it) reached the server within
  ~2 s; a START on a run in flight after a longer silence ends the run where the server last heard it. Honest locks / app switches still resume.
- **THE DAILY'S WRITE BOUND (D6, from the dailies chat Dec 15):** a HIGH RISE daily run takes at most N chunks and B bytes a chunk, at the
  server AND in database.rules.json; anything over is refused. N is measured against the hidden CEILING (floor 1,500 — a run that
  legitimately reaches it must never be refused), with a margin — not just the best honest run.
- **D2 (the self-served room hold) is NOT in this pass** — shared daily-room code; OPEN FOR BEN.

## HIGH RISE — FUN PASS A: THE COMEBACK + THE TWISTS (Dec 17 — the owner; the pass log: docs/games/passes/highrise-fun-a.md)
- **WHY (Ben, Dec 16–17):** friends call HIGH RISE "stressful" and "repetitive". Keep the runaway-train panic (the tower chipped away) — it's the
  game's best feeling. Give it a way back (THE COMEBACK) and variety (THE TWISTS). THREE STARS is FUN PASS B.
- **THE COMEBACK (every mode — solo, match, daily):** when the slab is THIN (≈ under a third of the full width on its thinner side — the sims set
  the exact line, named), grow-back starts after 3 perfects in a row instead of 6. Each comeback grow-back: the slab flares wider,
  comeback-flare.mp3, the announcer's "COMEBACK!". A wide slab keeps today's rule.
- **THE TWISTS (this pass ships three; HEAVY WIND later):**
  · GOLD FLOORS — every 10th slab is gold. Land it PERFECT and the slab grows back at once (one grow-back, no streak needed). Not perfect = an
    ordinary floor. gold-slab.mp3 when it enters (soft), gold-perfect.mp3 on a perfect gold landing (the best sound in the game).
  · WIDE LOAD — bigger slabs, a faster slide (the sims set both so it plays fair and feels different, the numbers named).
  · NIGHT SHIFT — the tower goes dark; only your slab (and the last few floors' edges, so the player can aim) glow. Readable on an iPhone,
    unzoomed, by day and night.
- **WHERE TWISTS PLAY:** THE DAILY always has one (the day picks it). MATCHES: the host picks on the start screen NORMAL or TWIST MODE; TWIST
  MODE = a RANDOM twist each match (the match picks it — the same on every phone), not the daily's. SOLO stays plain.
- **THE BOARDS (fairness):** a twisted run (daily or match) NEVER counts on the all-time TALLEST TOWER board (highrise-solo: the record, its
  week, THE AVERAGE, the height cards). It still counts on the daily's own board / points / ticket and on the match's result + podium + XP.
- **THE START MESSAGE:** when a twisted game starts, at the TOP of the screen before the first slab: "DAILY TWIST" (the daily) or "TWIST MODE"
  (a match) · the twist's name big · one line saying what it does (+ a small picture: a gold slab, a wide slab, a dark tower) · under it in
  small print: "* For fairness, twist runs don't count on the TALLEST TOWER board." twist-stinger.mp3 with it. Daily: once a day, not on every
  try; match: every phone, before the match starts. Readable unzoomed at 375 wide.
- **THE DAY LINE:** the daily's twists start Mon Dec 21, 4 am New York (one rule set per day); matches + THE COMEBACK go live at the deploy. If
  the pass ships after that line, the next 4 am HIGH RISE daily day instead — named.
- **A NEW RULES VERSION:** every run ever played still replays on the row it was played on.

## HIGH RISE — FUN PASS B: THREE STARS (Dec 17 — the owner, Dec 16–17; the pass log: docs/games/passes/highrise-fun-b.md)
- **THREE STARS cancelled by Ben (Dec 17) — the ticket looked cluttered; not to be rebuilt.** (Built and then removed whole in the same pass —
  the code is back to FUN PASS A's 3933fd80; the decisions below are kept only as the record of what was cancelled.)
- **THREE STARS (Ben, Dec 16–17):** every HIGH RISE daily has three small goals beside the floor number, so a bad run can still earn something
  and friends compare stars, not only floors. One EASY, one MEDIUM, one HARD.
- **THE GOALS:** a short pool (≈ 8–10); the day's seed picks one from each tier, the same for everyone that day. Examples: 5 perfects in a row ·
  reach the clouds (floor 60) · a grow-back · a COMEBACK · 10 perfects in one run · reach floor N · no miss in the first 20 floors · on a GOLD
  FLOORS day: land a gold perfect · on WIDE LOAD / NIGHT SHIFT: a goal that fits it. The words: short, plain, readable unzoomed at 375 (no
  reading walls — kids in the back of a van).
- **THE SIMS SET THE TIERS:** a median player gets EASY most days (~80 %), MEDIUM sometimes (~40 %), HARD rarely (~10 %) — measured per goal, per
  twist; the numbers named.
- **SERVER-CHECKED:** the stars are worked out by the server from the run's own replay (the judge already replays every daily run) — the phone
  never says what it earned. A held run's stars wait with it (THE HOLD) and come with RELEASE.
- **STARS ARE FOR BRAGGING:** no change to daily points, XP, the streak, THE RACE or any board.
- **WHERE THEY SHOW:** today's ticket (the three goals before you play, lit as you earn them after) · the end card (each star lands with a small
  spark + a soft chime — the existing sound set, no new files) · the daily's SCORES (each friend's stars beside their floors) · SHARE TODAY + THE
  BIG FIVE (★★☆) · HOW TO PLAY (one line: "Three stars a day: small goals — chase them even on a bad run").

## SIDEWAYS — THE WEATHER ZONES (Dec 17) (the districts redone as weather — the owner, Dec 16: "you couldn't really tell them apart, and it felt cheap — but the rain, the storm and the lightning really stuck out"; the pass log: docs/games/passes/sideways-weather.md)
- **THE LESSON:** the camera looks DOWN at the road, so the road fills the screen. Scenery beside the road (cranes, containers, mesas, dunes)
  sits at the edges, is too small to read at phone size and looked cheap; the owner couldn't tell the districts apart. What worked was
  WEATHER — the Storm's rain + lightning: ON the screen, OVER the road, moving, impossible to miss. Every zone is now defined by on-screen
  atmosphere, not roadside props.
- **THE ZONES** (same stage bands, LOOK ONLY — rule set v12, every replay identical, no board reset): CLEAR (1–5, Downtown as today) →
  NEON FOG (6–10) → SNOW (11–15) → THE STORM (16–20) → THE TUNNEL CITY (21+, the final zone, no loop). The bridge MOMENT stays (the zone's
  name big + the crossfade) — the whole screen's atmosphere switches, not just the sky.
- **THE ZONES' LOOK:** NEON FOG = thick glowing fog banks rolling across the view, every car's lights blooming through it. SNOW = flakes
  streaking past the camera, glittering in the headlights. THE STORM = today's rain + lightning pushed further: heavier rain, tire spray
  behind cars, a lightning flash that lights the whole screen (at most one every ~9 s — never a strobe). THE TUNNEL CITY = the weather
  stops dead at the portal.
- **THE NIGHT TUNNEL IS APPROVED AS IT IS (the owner, Dec 16)** — its look is not changed; only the weather stopping at the portal + the
  no-grey-void check apply to it. The DAY tunnel gets warm, bright light strips + the rings / strips sweeping OVER the car more often (it
  should feel like a tube, not grey racetrack walls).
- **REMOVED:** the built roadside props (cranes, containers, water glow, mesas, dunes) — they don't read and look cheap; the code they free
  pays for the weather (and leaves room for v13).
- **THE FAIRNESS RULE (unchanged + stronger):** the road, the cars, the barrier + lane markings keep their colours + readability; FOG + SNOW
  NEVER HIDE TRAFFIC — the fog thins over the road band itself, cars + their lights always cut through it, snow is never dense over the
  lane ahead of the car.
- **NO GREY VOID:** whatever the camera sees beyond the road (every zone, both looks, tight turns + the jumps included) is a clear, defined
  surface or a clean dark / sky fade — never a smeared, stretched or banded grey haze (the owner's Dec 16 screenshot: the DAY tunnel's
  beyond-the-wall area in a tight turn).
- **THE DAILY:** its end card + share carry the REACHED line too (look only).
- **THE SWITCH:** `?district=clear|fog|snow|storm|tunnel` (the old words docks / desert / downtown keep working as aliases) — the lab + the
  test page; `/sideways-play` passes every documented test-page switch on to the stage.
- **PERFORMANCE (the gate):** a MEASURED 60 fps in every zone, both looks, every tier, 1× + 4× CPU, NUCLEAR on the densest road + a chase;
  no big frame at a zone change or the portal; lower tiers thin the weather first, never the fairness rule.

## SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC (Dec 18) (a new rule set + a fresh board — the owner; the pass log: docs/games/passes/sideways-v13.md)
- **GOLD GEMS:** a gold gem about once every 6–8 corners (varied — never predictable), FIXED on the road (never moving), always on a slightly
  risky line: tight on a corner's INSIDE, or placed so a traffic car is passing right beside that spot when the player arrives (a near miss to
  grab it). Driving through it = **+1 CORNER** (added into the corner score — still ONE number); ignoring it costs nothing. THE LOOK = premium,
  like a polished video game: a cut gem, spinning, sparkling, hovering just above the road, readable at real phone size, never mistakable for a
  car or a sign; the grab = a gold burst + a floating "+1". DAY + NIGHT. Deterministic + judged (the server's replay places + scores every gem).
- **SMART TRAFFIC — two behaviours:** (1) a car SIGNALS (its blinker) then CHANGES LANE ~1 s later; (2) a SEMI switches on its flashing CAUTION
  lights, then SLOWS + BRAKES (an air-brake hiss). From stage 4, rare at first, more common later (like the chases). THE FAIRNESS RULES: always
  ≥ ~1 s of readable warning before the move; never into / never closing the ONLY open lane; never inside THE SEE LINE; THE GAP RULE holds. A
  move the player can't react to is a bug, not difficulty. Deterministic + judged.
- **SOUNDS** (`Downloads\NEON\sideways-v13\`, credits.txt): the gem = gem-pickup.wav (CC0, Qvantor) — ONE chime every time, a tiny random
  pitch change per grab (never a second sound); measured −9.1 LUFS (very loud — played well down, level-matched). The air brake = BOTH takes
  alternating at random: semi-airbrake.wav (CC0, buzkill; −20.6 LUFS — brought up) + semi-airbrake-b.wav (CC BY 4.0 — "Truck, air release." by
  SoundLover16 (Freesound), trimmed, high-pass filtered and level-adjusted). `?gem=b` lab switch for gem-pickup-b (CC BY 4.0 — "UI Reward
  Sparkle V02" by zenosounds, credited only if shipped). The game works silently.
- **THE BOARD:** v13 = a FRESH board `sideways-v13` (old rows hidden, never deleted — as v12). v12 and older: paid, never ranked. Rooms + THE
  SIDEWAYS DAILY move to v13.
- **CODE BUDGET:** SIDEWAYS is 945 of 970 KB — v13 must FIT (lean engine logic, reuse the near-miss / lamp / spark / HUD code); if it doesn't,
  trim old code — never raise the budget.
- **THE TUNE:** a great run still ends ~150–200 corners on v13 (gems add score, smart traffic adds difficulty: harder to master, not easier);
  the 600+ HOLD + THE SIGNATURE re-measured (0 honest runs flagged, the cheat bot 100 %); THE DAILY's points curve re-set from v13 bots (a
  decent day ≈ 50, a great ≈ 97, floor 10). PERFORMANCE: a measured 60 fps.

## THE RESCORE — SIDEWAYS RESTORE (Dec 18) (the owner; the pass log: docs/games/passes/rescore.md "SIDEWAYS RESTORE")
- **SIDEWAYS' daily points (Ben, Dec 18): RESTORE THE RESCORE's real-run marks from Dec 21** — 100 corners = 100 · 75 = 86 · 50 = 68 ·
  25 = 40 (as THE RESCORE set them; straight lines, the floor 10). v13's bot curve (80 = 100 · 76 = 97 · 46 = 50) is withdrawn: it gave a
  typical real run (~48) ~52 vs 66–70 on every other daily. Re-checked from real v13 runs at the mid-January rescore.
- **THE POINTS FILE's OWNER:** `js/core/daily-points.js` (every daily's curve) changes only in a dailies-chat pass. A game's pass that thinks
  its daily's points need changing names it under OPEN FOR BEN instead.

### BREACH — P1 THE TERMINAL PICTURE (Dec 17)
- BREACH: a Simon-style memory DAILY on a bizarre terminal in a weird underground room. One life, one try a day. Pairs with HIGH RISE: BREACH Sun · Tue · Thu · Sat, HIGH RISE Mon · Wed · Fri, only once BREACH is live (HIGH RISE stays daily until then).
- NIGHT ONLY, one look (ignores the day / night setting, like THE BOUNCER).
- Six keys: lightning bolt yellow · alien head green · Bitcoin orange / skull + crossbones bone white · Saturn cyan · eye in the pyramid purple.
- LIT = INVERTED: off = dark glass, the carved symbol dim in its colour; lit = the whole glass a solid blaze of its colour, the symbol BLACK in it.
- Order: the picture (approved by the owner first) → playable → the room, the lockout, the win, the sound → the intro clip → the daily.

### BREACH — P2 PLAYABLE (Dec 18)
- The owner approved P1's picture. KEPT as P1 made them: the holes in the symbols glow dimly when lit (the alien's eyes, the skull's sockets, the pyramid's eye …) and the symbols' size (clear inside their keys).
- Rules: the code starts at 3 symbols and grows by one a round, up to 22 (LAYER 01 = 3 symbols … LAYER 20 = 22). Never the same symbol three times in a row. ONE LIFE: a wrong key ends the run. One try a day (the daily comes in P4).
- THE TAP CLOCK: about 5 s for each tap; the screen flickers from about 3 s; stalling past it = locked out. It starts only when the code has finished playing; taps during the playback do nothing.
- ONE FREE RETURN: leaving mid-run (a call, a lock, an app switch, a reload) once = that round replays from its start; leaving a second time in the same run = locked out.
- SCORE = total correct taps (a full run = 250). POINTS (provisional): 10 + 89 × (taps / 250)^0.6, rounded; 100 only for the whole code.
- SPEED: steps after the 5th, 9th, 13th and 17th signal (the real Simon steps + one more).
- ONE KEY LIT AT A TIME. Each key has its own tone, made in code.
- The code's length is NEVER shown anywhere.

### BREACH — P3 THE ENDINGS + THE SOUND (Dec 18) (the owner; the pass log: docs/games/passes/breach-p3.md)
- **THE LENGTH (owner change, Dec 18 8:52 pm — REPLACES "3 → 22, LAYER 20, 250 taps" above):** LAYER 01 → LAYER 15, the code grows 3 → 17 symbols, 150 correct taps for the whole code (a perfect run ~2.5 min). ONE config number (the final layer) that everything derives from — the owner may lower it later. The length stays hidden from the player.
- **THE POINTS:** 10 + 89 × (taps / 150)^0.6, 100 only for the whole code.
- **THE SPEED STEPS:** after the 5th, 9th and 13th signal (the 17th-signal step is gone).
- **THE GRACE:** a tap during the final ~150 ms of the last playback key is held and counted as the first answer (the engine + the replay judge both use it; one config number).
- **THE END SCREEN** shows LAYER reached + POINTS only. TAPS are never shown to the player (they stay in the run log) — taps + points together give away the code's length.
- **THE KEY TONES** = option B, the dark analog synth (the owner's TONES-B spec + its reference clip = what the game must match).
- **THE SCREEN-TEXT SOUND** = "K1": a blip per letter as a status line types, a low hum swelling under the line, a rising two-note "verified" at its end. Made in code.
- **BETWEEN ROUNDS (and before LAYER 01):** the last correct tap → layer-clear → the next status line types with K1 → K1's "verified" → a ~300 ms beat → the playback. The status line never types or sounds during the playback or the player's input.
- **THE SOUND SET:** room-hum (ROUND 1 — the owner's choice by ear), deep-drone-v2, access-granted-v2, eye-opens-v2, and round 1 for crt-on, layer-clear, sparks, access-denied, power-down, data-load. typing.wav is DROPPED (no keyboard in the picture; the win uses K1). ElevenLabs Starter plan (commercial OK).
- **A WRONG KEY:** the key flashes clearly RED + the machine shakes (never colour alone).
- **THE WIN PHOTOS:** six public-domain / Copernicus open-data photos. The place names + the real coordinates NEVER go in the public repo or any shipped file; P4 serves them from the server. Until then the lab uses stand-in coordinates.
- **NO FREE PLAY (owner change, Dec 18 8:50 pm — REVERSES the earlier free-play plan):** BREACH is the DAILY ONLY (Sun · Tue · Thu · Sat) — no endless mode, no single-player entry in the game list. Removed from ROADMAP / docs/breach.md / P4's scope.
- **THE TICKET (for P4):** after playing, the daily ticket opens the FULL terminal, locked (the loss or the win screen + the result + the countdown + the standard daily buttons). P3 builds the locked screens; P4 wires the ticket.
- **THE ROOM'S STORY (for the intro + P3b):** a WWII / Cold War military bunker built around THE ARTIFACT (the stone, the carved eye, the rust + the terminal are one ancient alien object) — the owner's design document's Dec 18 sections.
- **P3 IS SPLIT:** P3 = the endings + the sound (this pass); P3b = the room waking up by layer, the carved eye opening, the picture polish (re-renders). P3b's stages on 15 layers: 1–2 quiet · 3–6 signs light + cables pulse · 7–9 sparks + dust · 10–12 lights fail + glitches · 13–15 the carved eye opens.

### BREACH — P3b THE ROOM WAKES UP + THE PICTURE POLISH (Dec 19) (the owner; the pass log: docs/games/passes/breach-p3b.md)
- **THE LOSS SCREEN in two stages** (the owner, Dec 19 9:10 am — one idea per screen): (1) ACCESS DENIED fills the glass and flashes 2–3 times; (2) three tiers only — LOCKED OUT · LAYER NN · NN POINTS · THE COUNTDOWN BIG (the largest thing on the glass, a tiny "NEXT BREACH" label).
- **THE LOCKED WIN:** the photo fills most of the glass, one line under it (the coordinates + FILE n / 6), the countdown big; if it can't all fit readably, the countdown wins over the coordinates line (the coordinates stay one tap away, full screen).
- **CLOSE FILE** (the owner, Dec 19 9:15 am): after the full-screen file finishes loading, a small CLOSE FILE control + tap-anywhere return to the locked win screen (the same from the file opened later off the locked screen). Terminal style, no pills, never gold.
- **THE KEYS** (the owner, Dec 18 10:05 pm): unlit = the six symbols much brighter + saturated (clear yellow · green · orange · bone · cyan · purple) with a faint glow of their colour on the glass, the key bodies dark metal; lit = FULL brightness, the most vivid version of the colour (solid block + black symbol), its light spilling onto the collar, the neighbouring metal and the glass, the screen catching a faint tint. A lit key is always unmistakably brighter than an unlit one. (P2's "+22 %" was too timid.)
- **THE ROOM WAKES UP on 15 layers:** 1–2 quiet · 3–6 the etched signs light + the cables pulse · 7–9 sparks + drifting dust · 10–12 the lights fail (flicker / brown-outs) + screen glitches · 13–15 the carved eye above the terminal OPENS (eye-opens-v2, wired in P3). Each stage keeps the earlier ones. Big changes only BETWEEN rounds (during the line phase), never during the playback or the input.

### BREACH — P3c POLISH + THE PLAYTEST LINK (Dec 19) (the owner; the pass log: docs/games/passes/breach-p3c.md)
- **THE FRAMING:** the whole carved eye (closed + open) is always inside the visible area, Safari bars included, at 375 / 390 / 402 / 430 pt — the machine scales down slightly rather than crop the eye.
- **NO BUTTON BAND:** the daily buttons (P4) appear only on the locked screen, laid over the dark area below the keys; during play the machine uses the full height. The dashed placeholder is removed.
- **THE RED LAMP BREATHES** (a slow eased fade dark ↔ full glow, ~2.5 s), never blinks.
- **THE ENGRAVINGS RUN ON PLASMA** (yellow · orange · hot pink · purple · electric blue flowing through the grooves), following the room's wake-up stages; never flashing with the code; dimmed during the playback.
- **THE GLITCHED STATUS LINES** (layer 10+, e.g. "IT SEES YOU" with corrupted letters) stay as they are — the owner likes them.
- **THE PLAYTEST LINK /breach-test:** the real game for the owner's friends to tune the difficulty — unlimited runs, no TUNE / NEW CODE / WIN NOW, results shared by SCREENSHOT (no server, no saved results), never reveals a secret file; linked nowhere; one config flag turns it off (P4 turns it off at BREACH's go-live).
- **NO BUNKER PROPS** in the game picture (the owner: skip them — the bunker is told in the intro clip). The picture is FINAL.

### BREACH — P4a THE SERVER + THE RULES (Dec 20) (the owner; the pass log: docs/games/passes/breach-p4a.md — P4b = the client, the ticket, the go-live)
- **THE OPEN EYE has a clear dark slit pupil**, looking STRAIGHT AT THE PLAYER, never washed out by the glow (the glow sits round the iris + on the stone lids; the pupil is the darkest thing in the eye; a small hard glint is fine).
- **THE ALTERNATING PAIRS (generic, reusable):** a pair = { games, switch day, starting game }; from the switch day the pair alternates by day number, one game a day, never the same game two days in a row (a test proves it across every pair's switch); before its switch a pair keeps its old schedule. **BREACH / HIGH RISE:** switch day = BREACH's go-live MONDAY (set in P4b), BREACH first; until then BREACH is not a daily and HIGH RISE stays daily. The existing pairs (COAST CLEAR / GLOW WORDS, THE DROP / SIDEWAYS) stay UNCHANGED (the dailies chat moves them from Mon Dec 28). (Replaces "BREACH Sun · Tue · Thu · Sat / HIGH RISE Mon · Wed · Fri".)
- **BREACH THE DAILY:** one try per player per BREACH day; the same code for everyone that day; the server judges the run by replay; score 10–100 (100 only for the full crack of 15 layers); a tie-break of the run's total answer time (faster wins), then the finish stamp.
- **THE SECRET FILES:** the six photos + their coordinates live only behind the server; the server hands ONE file (photo + coordinates + its number of 6) only to a player whose run it judged a full crack; each player gets a file they haven't seen until they've seen all six, then the cycle repeats. Nothing about them is readable in the public repo or site.
- **THE CARD "IT SEES YOU":** unlocked only by a server-judged full crack of a real BREACH daily (never the lab or /breach-test).

## SIDEWAYS — THE DAILY'S MUSIC FIX + THE CARDS + THE BACKFIRES + WHAT'S NEW (Dec 18) (the owner; the pass log: docs/games/passes/sideways-cards.md)
- **THE DAILY'S MUSIC:** the SIDEWAYS daily plays ONE song — the game's own driving track; the city's music is silent during the try and comes back after (as PRISM DROP's daily).
- **SIDEWAYS CARDS** (the owner approved the art Dec 18 — they ship LIVE, straight out of the lab): GOLD RUSH (rare) = 8 gems in one run · SHAKEDOWN (epic) = wreck 2 cops in one run · END OF THE LINE (legendary) = reach the Tunnel City (stage 21). Earned ONLY from the feat flags of the SERVER's replay (v13), on any run the server judges (solo, daily try, match) — from this pass on, nothing retroactive.
- **Art picks:** card-gold-rush-b.png · card-shakedown-b.png · card-end-of-line-v2.png (the car from BEHIND, tail lights, driving INTO the tunnel). The road's speed streaks stay as they are.
- **BACKFIRES** (ElevenLabs, the owner's own Starter plan, commercial licence): BIG GEAR (stages 12 · 15 · 18) = a double pop, #5 and #4 taking turns · the exit of a LONG drift = one pop (#1 / #2 / #3 at random) about 1 in 3 times, never two within 4 s · a short tailpipe flame with each pop. Look + sound only.
- **WHAT'S NEW:** one card, once per device, on the first SIDEWAYS open after this pass.

## SIDEWAYS — THE OLD BOARD BACK + THE SCORE OUT OF THE WAY (Dec 18) (the owner; the pass log: docs/games/passes/sideways-board-hud.md)
- **THE BOARD:** the v14 reset is undone. SIDEWAYS ranks on ONE board again — the v13 board (`sideways-v13`) comes back with every row on it; v14 runs count there from now on. The few rows already on `sideways-v14` are carried in (each player's best kept). v13 + v14 share one board on purpose (the owner: keep the friends' scores; v14's busier traffic is a small difference). The v12 board stays retired.
- **THE SCORE** (players' feedback: it sits over the road ahead in the top right): moved UP into the strip just under the status bar, a bit smaller, and it FADES to see-through whenever the road or a car would be behind it. Not lower, not bottom-left (the left thumb + the behind markers live there).
- **The cards pass's OPEN FOR BEN, all closed** with the chat's takes: (1) the late road stays at the fair limit (~17–18 s per move) — no fairness rule loosened · (2) lane changes outnumbering brakes is fine (fewer semis) · (3) backfire #1's 4 dB is fine; #5-then-#4 + the replaced crackle / big bang are right · (4) a daily try started instantly may be silent until the song loads — accepted (no city music in the gap) · (5) the daily's points curve stays the dailies chat's.

## SIDEWAYS — THE SCORE'S DARK BLOB (Dec 18) (the owner; the pass log: docs/games/passes/sideways-score-hotfix.md)
- **THE SCORE'S LOOK** (the owner's phone, Dec 18: "the black glow behind it is way too strong" — by day the wide soft black glow smears into a dark cloud and the small lines are hard to read; faded, the glow stays and leaves a dark stamp): the wide black glow is replaced by a THIN CRISP DARK OUTLINE + a small tight shadow, day + night. The faded score = 45 % (was 30 %), the outline fading WITH the letters. The corner score is hidden on the end screen (the big number is there).

## THE DAILIES — PLACE BONUS + NO CAP (Ben, Dec 18–19) (a dailies-chat pass; the pass log: docs/games/passes/place-bonus.md)
- **NO CAP:** every daily's r1 curve keeps rising past its 100 mark at HALF the slope of its last stretch (FREEFALL: 180→210 floors = +20 → past
  210 floors +1 point per 3 floors, so 248 floors ≈ 113). THE PASSWORD has no "past 100" (fewer than 4 guesses can't beat 100). COAST CLEAR past
  1:20 the same rule on its time. A better result still NEVER scores fewer points.
- **THE PASSWORD'S TIME:** inside the same guess result, the run time moves the points by up to −7: at or under the p10 run time = 0, at or over
  the p90 = −7, straight line between (whole points). p10 / p90 are FIXED numbers measured once from the real runs (the server's own run times)
  and written in the file with the date — never recomputed per day (a point once earned never moves). −7 keeps every guess step (−8) in order: a
  slow 5-guess run (93) still beats a fast 6-guess run (92). Lockout rows unchanged.
- **THE PLACE BONUS:** each daily, each day: 1st +15 · 2nd +10 · 3rd +5. Places use the daily's OWN board order and its existing tie-breaks (THE
  PASSWORD: the faster run). Only COUNTED results; a HELD result has no place until released. Minimum players that day on that daily: 1st needs 2
  or more · 2nd needs 3 or more · 3rd needs 4 or more.
- **The bonus feeds THE RACE ONLY** (that day's total). Not the daily's own boards, not ALL TIME's average, not DAILY BEST, not XP.
- **SETTLED once the day closes (4 am New York):** the server's own path settles a closed day ONCE (idempotent — safe twice), e.g. on the first
  read / report after 4 am, like the other server carries. A release after settling re-settles THAT day; a weekly crown already given never moves.
- **THE POINTS BREAKDOWN** sheet shows the bonus as its own line per day ("1ST · THE PASSWORD +15"); THE RACE total includes it; the best-5-of-7
  day rule drops whole days including their bonus.
- **The points sheet's "/ 100":** keep 100 as the mark, a run past it shows its real number (e.g. 113).
- **ALL of it from RESCORE_DAY (d20261221).** Every day before keeps exactly today's points (the golden test stays green).

## THE PASSWORD — THE NEW LOOK (Ben, Dec 19) (LOOK PASS 1 — look only: no rules, no scoring, no server change; the pass log: docs/games/passes/password-look-1.md)
- **A REAL RENDERED SPEAKEASY LOOK** (Blender → packed pictures, like BREACH): **THE FRONT DOOR** = a heavy riveted wooden door, a brass name
  plate "THE PASSWORD", a brass peephole slot — a wet brick alley with neon at night / a weathered painted door on a sunny brick side street by
  day. **THE BACK ROOM** = a brass vault door with a wheel, red velvet walls — neon edge light at night / warm window light by day. Speakeasy,
  not medieval. The target = Grok's concept art (`Downloads\grok\password\pw-*.png` — the look to hit, never files to ship: their letters are
  painted) + the keypad mock-ups (`keypad-mock-night.png` / `keypad-mock-day.png` — the direction, not the pixels; their brass is flat, the real
  one gets the door's metal texture + light). The real parts: `Downloads\grok\password\assets\` (CC0 / CC BY) + `sources.md` (the credits —
  every CC BY one goes in the site's credits).
- **THE GRID** = a brass-framed panel of BACKLIT GLASS TILES set into the door (6 rows × 5). The letters + colours are drawn LIVE by the game over
  the rendered picture (they change every guess). Right spot = GREEN glow, wrong spot = GOLD glow, ruled out = dark glass — the SAME marks by day
  and night (only the scene's light changes).
- **THE BRASS KEYPAD** (THE PASSWORD only — the shared kit keyboard stays as it is for every other game): a brass plate mounted on the door below
  the panel (riveted corners, aged brass), each key a dark glass button in a brass bezel like the tiles, a serif letter; right = green glow, wrong
  spot = gold glow, ruled out = darker glass with a dim letter (still readable); ENTER + DEL wide keys at the ends of the bottom row. Key size =
  today's keyboard (no smaller tap areas). The whole screen reads as ONE object: the scene → the panel → the keypad.
- **NO background ambience sound** (Ben's call). The sounds + the door / vault opening come in LOOK PASS 2.

## THE PASSWORD — THE LOOK REDO (Ben, Dec 19) (LOOK PASS 1 REDO — look only: no rules, no scoring, no server change; the pass log: docs/games/passes/password-look-redo.md)
- **LOOK PASS 1's Blender look is REJECTED and removed** (it buried the scene under full-width UI and looked nothing like the reference).
  THE PASSWORD's screens = **Ben's four approved stills** (`Downloads\grok\password\redo\approved\still-{front,back}-{night,day}.png`, 1290 × 2796 =
  a 430 × 932 pt phone at 3×): Grok's painted scene fills the whole screen (THE FRONT DOOR / THE BACK ROOM × NIGHT / DAY — the backgrounds to
  ship: `Downloads\grok\password\redo\{front,back}-{night,day}.png`, the same pictures with nothing drawn on them; Grok's own art, no credit
  needed); the game draws ONLY the live pieces into it.
- **The live pieces, placed exactly as in the stills:** the letters + glass tiles in the painted 6 × 5 slots (green = right spot, gold = wrong
  spot, dark = ruled out, cream letters while typing; glow + flip as today) · a small engraved-style tag under the panel ("THE FRONT DOOR · 4 OF
  6 LEFT") replacing LOOK PASS 1's two-lamp door row · the brass keypad drawn ON the painted brass plate (dark glass keys in brass bezels, serif
  letters, ENTER + DEL wide at the ends of the bottom row; ruled-out keys clearly darker with a dim letter; green / gold lit keys glow) · the
  menu + music buttons in the top corners.
- **THE FIT:** at 430 × 932 and 390 × 844 the screen = the still, scaled. A SHORTER visible area (Safari with its bars: 375 × 548 · 390 × 664 ·
  430 × 746): the scene + panel anchored up, the plate + keypad anchored down, the painted door between them gives; if that is not enough,
  the whole composition scales down evenly. Never crop the panel, the plate or a key; tiles never under 34 pt, keys never under 40 pt tall.
  Wider screens / desktop: the composition centred at phone size, the sides = the same picture scaled to cover, blurred + darkened (one layer,
  no new art); the keypad matches the plate (**Ben's answer to LOOK PASS 1's OPEN question: on a desktop the keys may be smaller than the
  phone's**).
- Day / night = the match kit's switch (unchanged). THE FRONT → BACK reveal keeps LOOK PASS 1's timing, now between the two paintings. The end
  screens stay, sitting in the panel. The door tag ≥ 13 pt, every letter crisp at 3×. No pills. 60 fps MEASURED (390 × 844 @3×, CPU slowed 4×).
- **The approved stills are the pass / fail test:** a screen that doesn't match its still side by side is not done (a fresh-eyes reviewer
  answers per screen; "deliberate choice" is not an allowed answer — the still wins).

## THE PASSWORD — LOOK PASS 2: THE MOMENTS + THE SOUNDS (Ben, Dec 19) (look + sound only — no rules, no scoring, no server change; the pass log: docs/games/passes/password-look-2.md)
- **THE ONE RULE:** Ben's approved stills (`Downloads\grok\password\redo\approved\`) stay the look. NO new art, NO new painted or modelled
  pieces. Every moving piece is CUT FROM the shipped paintings themselves, or LIGHT (glow / warm light) and SOUND on top of them. A move that
  can't be done cleanly that way is dropped (its sound kept) and named under OPEN FOR BEN — never new art to fill it.
- **THE SOUNDS:** Ben's picks (`Downloads\grok\password\sounds\PICKS.md` — ONLY the files it names; ElevenLabs, his paid plan, no credit
  needed). No background ambience (maybe later: pw-amb-bar-1 very quietly in the back room only). The game works fully muted.
- **THE FRONT DOOR:** the peephole cover slides open as the front door starts (pw-peephole) · LOCKED OUT = the cover slams shut + the deadbolt
  (pw-lockout) · SOLVED = warm light opens down the door's edge (pw-door-open), then the existing reveal into the back room.
- **THE BACK ROOM:** the vault wheel turns a few clicks on every submitted guess (pw-vault-wheel) · SOLVED = the wheel spins round, warm light
  glows out round the panel (pw-vault-open), then the win sting (pw-win-night / pw-win-day by the look) and the end screen.
- **TYPING:** a key tap = pw-key (rotate all 4 takes) · DEL = pw-delete-backup · ENTER = pw-enter · not a word = pw-invalid-backup + the row
  shake · each tile flip = pw-flip (rotate all 4), landing green = pw-hit, gold = pw-near (PICKS.md: pw-near-v2-1) — quiet, so a 5-tile flip
  never turns into noise.
- **GREEN + GOLD one step deeper** so the white letters reach at least 3 : 1 (the large-text minimum) — same hue, same glow.
- **The sounds' build:** the picked WAVs → the site's audio format (mono, trimmed, levelled into ONE mix — a look-ahead limiter like BREACH's),
  decoded at the first-tap unlock, zero latency on a key tap, a named budget. **Each moment** short + satisfying (under ~1.5 s; the reveal as
  before), input locked only while a moment plays, reduced motion = fades only; 60 fps MEASURED (390 × 844 @3×, CPU slowed 4×) through a solve, a
  lockout and a vault solve — Layout 0, decodes 0.
- **THE VAULT WHEEL's plate:** built from the painting (a rotational median of the wheel's disc, the plate behind the spokes); a ghost or a smear
  at real phone size in either look = DON'T ship the turn — keep the sound + a brass glint, named under OPEN FOR BEN.
- **THE HARD CHECK (the pass fails without it):** the four screens at rest beside the approved stills (`Downloads\neon\password-look-2\compare\`
  — only the deeper green / gold may differ) · real-speed MP4 clips at 390 × 844 of every moment, night AND day (`…\password-look-2\clips\`) ·
  a fresh-eyes reviewer per moment: new or fake art? ghosting, seams, smears at real size? premium? Any NO = fix it or drop the move.

## BREACH — P4b THE DAILY GOES LIVE (the owner's decisions, Dec 20 2026)
- **BREACH GOES LIVE on MONDAY DEC 21 2026** — its switch day: BREACH first, then strictly alternating with HIGH RISE (`js/core/alt-pairs.js#BREACH_SWITCH`
  = BREACH's row's `liveFrom`). If the pass can't be pushed + green before Sun Dec 20 ends (America/Detroit), MONDAY DEC 28 instead (the summary says so).
- **THE TICKET ART:** the eye in the pyramid, neon tubes, HIGH RISE's slot ink.
- **AFTER A RUN, and on a tap of today's played ticket:** the full-screen LOCKED TERMINAL (P3b / P3c's locked loss / locked win) with the standard
  daily buttons (SHARE · BACK TO THE DAILIES) laid over the dark base under the keys; opened through the one sheet stack.
- **THE INTRO:** once per BREACH day per player, skippable, then straight into the game.
- **THE SHARE CARD** never shows the code's length, the taps, the place, the photo or the coordinates — only BREACH, LAYER NN · NN POINTS (or
  ACCESS GRANTED · 100) and the day.
- **THE CARD "IT SEES YOU"** (legendary, "Fifteen layers deep. It looked back.") with Grok's art.
- **THE PLAYTEST PAGE closes at go-live** (PLAYTEST_OPEN = false from the switch day).

## BREACH — THE FABLE REVIEW: THE FINAL GO-OVER (the owner's decisions, Dec 20 2026; the pass log: docs/games/passes/breach-review.md)
- **THE TICKET'S EYE GOES AMBER:** in the eye-in-the-pyramid ticket art the IRIS is amber (the room's eye colour) with the dark slit pupil; the
  triangle + the almond outline stay the pair's blue ink. Day: a deeper amber that reads on the cream paper. SHARE TODAY + the share card use the
  same art.
- **THE LAB NEVER PLAYS A REAL DAY'S CODE:** the public lab (`/breach-lab`) refuses any seed that is (or could be) a live or recent daily code —
  it only plays its own random / test seeds.
- **THE FABLE REVIEW:** a review-and-fix pass; the rules, the difficulty (15 layers, the speed steps, the tap clock, the grace), the go-live
  (Mon Dec 21 2026, 4 am) and the approved look are unchanged.

## THE PASSWORD — BIGGER TILES + CLEARER KEYS (Ben, Dec 20) (look only — no rules, no scoring, no server change; the pass log: docs/games/passes/password-bigger.md)
Players: "the serif fonts are tougher to use and everything was just smaller" (measured at 390 pt: tiles 46 pt front / 44 × 39 pt back vs the
old look's ~54; keys in an inner strip with 2 pt gaps).
- **The backgrounds = Grok's redo2 paintings** (`Downloads\grok\password\redo2\` + its `slots.json`): square 162 px slots (≈ 49 pt at 390) on ALL
  FOUR screens — the same tile size front and back (the reveal never changes the tile size).
- **Tile + key + door-tag lettering = the site's bold SANS UI font** (no serif in THE PASSWORD's play screen). Tile letters ≈ 60 % of the slot;
  lit tiles fill their slot (~3 px inset).
- **The keypad spreads across the WHOLE brass plate:** ~10 px side margins, ~12 px gaps (≈ 4 pt), three rows filling the plate (~30 px top /
  bottom, ~16 px between rows); ENTER + DEL 1.5 × wide; key letters ≈ 42 % of the key height.
- **The approved stills** `Downloads\grok\password\redo2\approved\` replace the Dec 19 ones as THE PASSWORD's pass / fail spec.

## THE PASSWORD — BRIGHTER GOLD + GREEN (Ben, Dec 20) (look only — no rules, no scoring, no server change; the pass log: docs/games/passes/password-brighter.md)
Ben's answer to BIGGER TILES' OPEN "THE GOLD + GREEN" (every reviewer named LOOK PASS 2's deeper gold "duller"):
- **The tiles' + keys' lit colours go back to the approved stills' brighter gold `#de9c20` + green `#2eb05c`** (were LOOK PASS 2's one-step deeper
  `#b78520` / `#27a254`). **The 3 : 1 rule is WAIVED for THE PASSWORD's big bold tile + key letters** (white on them ≈ 2.1 / 2.4 : 1) — the owner's
  call, this game's lit tiles + keys only; every other text keeps the house's contrast rules.
- **Each white letter on a lit tile / key gets a soft dark shadow** (about `0 1px 2px rgba(0,0,0,0.45)`) so it stays crisp on the brighter colour.
- **The glow follows the new colours.** The colour-blind marks are unchanged.

## THE DAILIES — ONE RULE FOR EVERY PAIR (Ben, Dec 20 5:33 pm — supersedes the Dec 28 date below)
- "One rule for everything": EVERY alternating pair goes every other day from **MON DEC 21 2026** (d20261221 — `PAIRS_SWITCH = BREACH_SWITCH`), not
  only BREACH / HIGH RISE. Firsts unchanged: Mon Dec 21 = BREACH · GLOW WORDS · SIDEWAYS; Tue Dec 22 = HIGH RISE · COAST CLEAR · THE DROP. Sun Dec 20
  played COAST CLEAR + THE DROP on their old weekdays — no back-to-back. No weekday lists anywhere (the week help says "take turns — every other
  day"); each pair's board = the average of its best 3 days (2 to be ranked). Monday's notice says it in the BREACH line. Built + deployed by CITY
  PASS 2's Group 0 (docs/harbor/passes/city-2.md) — the dailies chat's area, the owner's call.

## THE DAILIES — THE PAIRS SWITCH (Ben, Dec 20)
- COAST CLEAR / GLOW WORDS and THE DROP / SIDEWAYS move to the shared every-other-day rule (`js/core/alt-pairs.js`) from **MON DEC 28 2026**
  (d20261228). GLOW WORDS and SIDEWAYS play FIRST on Dec 28 (COAST CLEAR and THE DROP both play Sun Dec 27 under the old weekday schedule — no
  back-to-back). Every day before Dec 28 unchanged. BREACH / HIGH RISE untouched.

## COAST CLEAR — THE RADAR (Ben, Dec 20) (look + sound only — no rules, no scoring, no server judging, no share-card data change; the pass log: docs/games/passes/coastclear-radar.md)
- THE ERA (standing): NEON SPEAKEASY is 1980s → future CYBERPUNK. Never 1920s / brass-and-parchment.
- COAST CLEAR keeps its name, rules and scoring. New look: a smuggler's speedboat RADAR console (80s → cyberpunk) — Grok's painting fills the
  screen; the game draws the radar board on its screen face, the time in red LED digits in the left window, the beacon count in amber in the
  right window, three warning lamps (lit from the -lit paintings), and DIG / BEACON as backlit glass set INTO the two painted button wells.
- The board: hidden squares = green scan squares with a slow, subtle static shimmer; cleared water = dark; numbers = glowing phosphor digits
  (1 cyan · 2 green · 3 pink · 4 yellow · 5+ as today's order, all phosphor-bright); beacons = orange ring + core that pulses gently; a slow radar
  sweep turning across the screen + faint scanlines. Colour-blind marks as today.
- "BUOY" becomes "BEACON" everywhere on screen (help text included). Internal ids / saved data / the server unchanged.
- SQUARES (Ben, hard rule): no square may be smaller — or its gap narrower — than today's at ANY phone size (today: ~38 pt at 390 wide, ~42.4 pt
  at 430). An automated test compares today's (the code before the pass) with the new at every named size.
- Moments: SPOTTED = a police-drone spotlight sweeps across the screen + the next warning lamp lights red (cc-spotted) · CAUGHT = all lamps lit,
  a red pulse on the SCREEN only (no full-screen flash) + cc-caught · WIN = a green "COAST CLEAR" sweep across the board + the win sting by the
  look. End screens: the site's end-screen standard (JAYWALK's layout), styled for the radar.
- No background ambience. Works fully muted. The sounds: only the files `Downloads\grok\coastclear\sounds\PICKS.md` names (dig rotates all 4).
- The paintings: upscaled with Real-ESRGAN (4x-UltraSharp vs 4x-Remacri — the cleaner one), never plain-stretched; the painted shapes traced
  per picture (night + day differ).
- Monday's pop-up (NEW THIS WEEK, id 'breach-live-1'): its A NEW LOOK line names THE PASSWORD and COAST CLEAR — only because COAST CLEAR's new
  look ships in this same push.
- The approved stills (`Downloads\grok\coastclear\radar\approved\still-night.png` · `still-day.png`) are the pass/fail spec.

## COAST CLEAR — RADAR POLISH (Ben, Dec 20 late) (look + sound only — no rules, no scoring, no server judging, no share-card data change; the pass log: docs/games/passes/coastclear-radar-polish.md)
- THE ERA: 1980s → future CYBERPUNK. Never 1920s. No pills.
- LED windows: real 7-segment digits (DRAWN, not a font) — lit segments + the faint unlit "8" segments behind (the ghost every real LED shows).
  Time = red, beacon count = amber.
- Dig sound = THE GLASS TICK (Ben picked it from a listen page), synthesized in code — replaces cc-dig-1..4. Other sounds unchanged.
  The recipe: a triangle at f gliding exponentially to 0.9 f over 20 ms (1 ms attack to 0.32, exponential decay 28 ms) + a white-noise burst
  12 ms → bandpass 5200 Hz, Q 2.5 (1 ms attack to 0.22, decay 12 ms); the four takes f = 2400 · 2650 · 2900 · 3150 Hz in turn; a quick chain
  (digs < 600 ms apart) steps the pitch up ~3 % a dig, max +15 %, reset after a pause.
- The end screen's board fills the screen face (the in-game board's side margins).
- THE LAMPS BREATHE: every lit warning lamp breathes from the moment it lights (spotted) — bright, easing down to a low glow (never off), back
  up, ~2.5 s a cycle — all lit lamps in sync. CAUGHT: all three breathe through the end screen. Ben: "a little built-in distraction — you
  deserve it if you get caught once."
- The DAY/NIGHT tag never sits on a button or text.

## HIGH RISE — THE TWIST REPEAT FIX (Dec 21 — the owner, Dec 20; must be live before Thu Dec 24, 4 am New York; the pass log: docs/games/passes/highrise-twist-repeat.md)
- THE TWIST REPEAT (Ben, Dec 20): never the same twist on two HIGH RISE dailies in a row. HIGH RISE now plays every other day (alternating with
  BREACH from Mon Dec 21 — js/core/alt-pairs.js), so "not yesterday's twist" is wrong: the day's twist avoids the twist of the PREVIOUS HIGH RISE
  DAY. Only days not yet played change; Tue Dec 22 may keep its twist.

## OVERCLOCK PASS 10 (OC10, Dec 21 — the owner, Dec 18 with the city chat; the decisions: docs/overclock.md "OC10 — THE OWNER's DECISIONS"; the pass log: docs/games/passes/oc10.md)
- THE SERVER GRADES OVERCLOCK SOLO (all 18 skill challenges, per challenge — never per tap): a verified solo run is a COUNTED PLAY (`sv`); the server's clock bounds every time; no timing changes; room matches unchanged; old solo runs never re-scored or retro-counted.

## GLOW WORDS — THE PAD MACHINE (Ben, Dec 21) (look + sound only — no change to the rules, the scoring, the hit zones, the server's judging or the share card's data; the pass log: docs/games/passes/glow-pad-machine.md)
- THE ERA: 1980s → future CYBERPUNK. Never 1920s. No pills.
- GLOW WORDS keeps its name, rules, scoring and hit zones. New look: a 1980s SAMPLER / drum machine (a 4 × 4 pad grid) — Grok's painting fills the
  screen (night: charcoal casing, neon-bokeh studio; day: cream casing, sunlit studio). The game draws: GLOW WORDS in the title plate (night Tilt
  Neon — GLOW green, WORDS pink, glowing; day Rubik 800 green / pink), the LCD (WORD · the word being built big · +N · FOUND NN — night glowing
  green on dark glass, day dark on the pale LCD), the SCORE as red 7-segment digits with the unlit ghost (COAST CLEAR's code), the TIME as the 22
  painted LED cells draining green → yellow → red (no clock number), the letters on the pads (Rubik 800, both looks), the found-words strip
  (newest first, the newest pink).
- Lit pads: night = pink backlight from inside, day = orange; a lit pad sits ~2 pt pressed. The path runs BENEATH the letters: night pink, day
  orange (was sky blue).
- PADS (Ben, hard rule like COAST CLEAR's squares): no pad smaller — and no gap narrower — than today's tiles at ANY phone size (~79 pt at 390
  today).
- The sounds are built in code (Web Audio), replacing the sound files — an 80s drum machine. The pentatonic climb per letter stays.
- The approved stills are the pass/fail spec (`Downloads\grok\glowwords\stills\still-night.png` · `still-day.png`).

## SIDEWAYS — THE CARDS MOVE (Ben, Dec 19) (look only — no rules, no server change; the pass log: docs/games/passes/sideways-cards-motion.md)
- SIDEWAYS's three cards get MOTION ("should be a lot of flair"), on the slim AND the full card. More motion the rarer the card. The art, crops,
  names, tiers and how they are earned stay exactly as they are. Straight to live, no lab hold.
- END OF THE LINE (legendary): light rushes OUT of the tunnel toward the viewer (the car is driving IN; never the other way, it would read as
  reversing), tail lights pulse, streaks on the wet road, the border laser. SHAKEDOWN (epic): police lights + the burning wreck. GOLD RUSH (rare):
  the gem's glints + a spark burst.
- FREEFALL's, HIGH RISE's and BREACH's still cards are NOT part of this pass.

## THE DAILIES — BUG HUNT (Ben, Dec 21) (a code review + fixes — no new features, no look changes, no change to the scoring rules or curves; the pass log: docs/games/passes/dailies-bug-hunt.md)
- A code review of the shared dailies code + THE PASSWORD, COAST CLEAR, GLOW WORDS. Every bug proven by a failing test before its fix. Points
  already earned are never changed without Ben's yes.

### BEN'S ANSWERS (Ben, Dec 21, evening — the hunt's OPEN FOR BEN; built the same night: docs/games/passes/dailies-bug-hunt.md "BEN'S ANSWERS")
- ALL TIME averages: one daily's average counts only the days that daily was ON, by the schedule that applied on each date (the old weekdays, then
  the pairs). Skipping a day it WAS on still counts 0. The overall dailies average is unchanged, no stored points move, the rows on the board are
  corrected without waiting for the player's next run.
- Runs from before Dec 21 that ended but were never scored: left as they are. Streaks: fine as built.
- A slow server start never costs clock time in COAST CLEAR + THE PASSWORD (as the other five dailies) — the server's clock only, never the phone's.

## ROOMS & MATCHES — BUG HUNT (Ben, Dec 22) (a code review + fixes — no new features, no look changes, no change to any game's rules, scores or replay; the pass log: docs/games/passes/rooms-bug-hunt.md)
- The rooms (getting in, staying in, the host, the seat, the chat), the match half of the seven playable games and their tests are hunted. Every bug
  proven by a failing test before its fix, on the old code in a separate worktree. Results already earned are never changed without Ben's yes.
- SIDEWAYS gets THE WAKE WITHOUT FRAMES (the other three replay games have it): the run steps on the clock when a page on screen gets no frame.
- OUT: the dailies (hunted Dec 21), each game's own rules + looks, cheating (reviewed Dec 12–16), XP / boards / accounts past "the match was reported
  once with the right result", the frozen + paused games — a real bug seen there goes to the inbox for its chat.

### BEN'S ANSWERS (Ben, Dec 22, evening — the hunt's OPEN FOR BEN; built the same night: docs/games/passes/pay-the-leaver.md)
- PRISM DROP + OVERCLOCK: a winner who leaves the room before the first report is read IS paid. The rule: in a room match, a named player whose
  seat is gone keeps his row if the server knows his account AND he has his own node of THIS match in THIS room. He gets exactly what the final
  result gives him, never more. Results already earned are not touched, no backfill.
- JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS: the phone that goes silent for 18 s or more mid-match and comes back to win: LEFT AS IT IS (closed).

## OVERCLOCK SOLO SCORES — BUG HUNT (Ben, Dec 22) (one job: a solo run from PLAY to the score on THE BOARD — no new features, no redesign, no change to its timings or points; the pass log: docs/games/passes/oc-solo-bug-hunt.md)
- A player who quits a PRISM DROP or OVERCLOCK match half-way KEEPS the XP of his place. Closed.
- SERVER-OPENED challenges (OC10's OPEN FOR BEN 2 — a forged start / forged SIGNAL LOCK times inside the floors): NOT BUILT, accepted. Closed.
- Results already earned are never touched, no backfill. Room matches, other games, the rest of XP + accounts = later passes.
- (Dec 22, after the pass) OC10's rules file, database.rules.dec21-oc10.json, WAS published on Dec 21. Closed.
- (Dec 22, after the pass) PICKING EASY RUNS (a cheater starts solo run after run and plays only the ones with challenges he likes — his answers are graded all the same): LEFT, accepted. Closed.
- (Dec 22, after the pass) THE MADE-UP SECOND PLAYER (a modified phone: 15 XP, up to 4 a day, never a counted play, never THE BOARD): LEFT, accepted. Closed.

## XP, LEVELS + ACCOUNTS — BUG HUNT (Ben, Dec 22, overnight — JOB 1 of two) (no new features, no redesign, no change to points, XP amounts, timings or game rules; the pass log: docs/games/passes/accounts-bug-hunt.md)
- Every payer, the level, the items, the streak, THE BOARD, the accounts (keys, passkeys, two devices, sign-out, rename, friends, gifts) are hunted. Every
  bug proven by a test that is red on today's code before its fix; no proof = listed as SUSPECTED, untouched.
- Nothing already earned is touched, no backfill: who may have been affected, how and how many is listed for Ben.
- What the last four passes proved clean is not hunted again (dailies-bug-hunt, rooms-bug-hunt, pay-the-leaver, oc-solo-bug-hunt).
- Already accepted, not worked on: picking easy OVERCLOCK runs · the made-up second player's 15 XP · forged OVERCLOCK start times · a quitter keeping his
  place's XP.
- JOB 2 (PHONE BEHAVIOUR) starts its first code change only once JOB 1 is pushed and seen green.

## PHONE BEHAVIOUR — BUG HUNT (Ben, Dec 22, overnight — JOB 2 of two) (no new features, no redesign, no change to points, XP amounts, timings or game rules; the pass log: docs/games/passes/phone-bug-hunt.md)
- What a phone does to a game: the screen going dark, a lock and a return (5 s, 1 min, 10 min), another app, a call or an alarm, the page thrown away, the back
  swipe, sideways, signal lost (10 s, 1 min, 5 min) and a very slow line, an update in the middle. For the seven games and every daily; heaviest on the dailies
  that dailies-bug-hunt did not test in the middle of a run (JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS, BREACH).
- A finished run is never lost silently and the player is told the truth. Every bug proven by a test that is red on today's code before its fix; no proof = listed
  as SUSPECTED, untouched. Nothing already earned is touched, no backfill.
- WebKit beside Chrome wherever it can show something; what only a real iPhone shows is listed for Ben, never claimed as checked.

## JAYWALK's 9 SECONDS (Ben, Dec 23 — his answer to PHONE BEHAVIOUR's open question)
- **YES: a JAYWALK solo run waits 9 seconds for its GO, the same as HIGH RISE, FREEFALL and SIDEWAYS** (it was 4). A good line starts exactly as fast as before; the wait says CONNECTING…, as HIGH
  RISE's does. PLAY AGAIN after an uncounted run asks the line first (3 s at most, HIGH RISE's), then the new run gets the full 9 s. No GO = NOT COUNTED, as before. Nothing else about JAYWALK
  changes; no rules change.
- The cloud's phone job runs every suite even when an earlier one is red, prints each result, and is red at the end if any was.

## THE DROP — THE TWO CHEATS (Ben, Dec 23 — the server review's D4 + D6; the pass log: docs/games/passes/drop-cheats.md)
- **HONEST PLAY WINS.** A phone that locks or loses its signal gets its run back however late its pause arrives (10 s to 15 minutes), the last upload delivered or lost. The review's "at most 60 s a
  pause" is NOT used.
- **The PLAY is bounded instead:** a late pause brings only the stretch an honest phone could have played after its last checkpoint. More play than that, or play that replaces checked play, is not
  dated back.
- **Everything STORED for a run is bounded,** not only the log's length; an honest 8:00 on a bad line fits with room to spare.
- Where honest play and the cheat look the same, the honest case is kept and Ben is told what is still possible. Speed, points, look and the pauses allowed do not change.

## COAST CLEAR — THREE FIXES (Ben, Dec 23) (one small job: no change to rules, scoring, judging, art or sounds; the pass log: docs/games/passes/coastclear-fixes.md)
- **In the home-screen app the console fills the screen to its bottom edge,** day + night (his iPhone, 402 × 874, night: cut in a hard line at y = 812, the last 62 pt empty). Squares and buttons
  the same size or bigger, never smaller. Safari unchanged.
- **The owner's dig readout is removed** (COAST CLEAR's DIG · SERVER · NET · MEDIAN line). The sonar ping and the server's timing stay.
- **Once a run is over, the red LED shows exactly the result's time** (it said 2:05, the result 2:06). The running clock, the result, the score and the server stay as they are.
- **THE PASSWORD and GLOW WORDS get the same full-screen fix if they have the same strip.** No other daily or game is switched on.

## BOT BLITZ (Ben, Dec 23) (id `botblitz` — a new game; P1 = the lab only, silent; the game's doc: docs/botblitz.md)
- **BOT BLITZ: a strategic crowd runner.** An army of little round robots rolls up a space causeway; you only drag left / right; the army fires on its own; gates + − × ÷ grow or shrink it.
- **ENDLESS:** no finish line; the run ends when the army hits 0. Difficulty ramps so an average run dies ~90 s and the top 5% reach ~3 min; past that it gets brutal but keeps going.
- **SCORING (P3):** endless sectors of ~30 s; a mothership WAYPOINT ends each sector and banks the current army as points; final score = everything banked + the army left at death.
- **DAILY (P3):** a new random seeded course every day, same for everyone, 3 tries, best counts, highest score wins the day; plugs into the shared daily module + weekly race; alternates every
  other day with JAYWALK (the dailies chat sets the pairing).
- **FIRING:** the front rows across the army's FULL width visibly fire, staggered (it must look like the whole army is blasting); damage is capped invisibly (~12 beams' worth) so firepower never
  snowballs with size; shots go straight ahead — steering is aiming; back rows don't fire. P1 = visual only; damage + gate shoot-up (one level, with a fill meter) come in P2 with weapons and enemies.
- **GATES:** + − × ÷, applied to the army by its CENTRE (a glowing ring under the army's centre shows it). COLOURS: team = cyan / white; good gates (+ ×) = GOLD; bad gates (− ÷) = hot RED; green,
  magenta, purple are kept for enemies. Shape-coded too: × double frame, ÷ split frame, − jagged edge.
- **WIDTH:** a bigger army is physically wider (risk at gaps / hazards later).
- **ENEMIES (P2),** internal working names: blob, snatcher, tripod, rogues — each with an EMPTY display-name field (Ben names them later).
- **WEAPONS / POWER-UPS (P2):** default blaster; ARC LASER + ROCKETS from supply pods; SHIELD, MAG-PULL.
- **LOOK:** CEL-SHADED 3D with ARCADE ENERGY. NIGHT = deep space (ringed gas giant, nebula); DAY = sunlit Mars. Same causeway in both. End screens use JAYWALK's end-screen layout.
- **SOUND:** its own separate pass (ElevenLabs, all effects + 2 music tracks), to run before Jan 13.
- **Multiplayer:** later (a same-course race), not in v1.
- **OPEN FOR BEN (P1, Dec 24):** past 300 bots the army's SIZE stays the same (4,812 and 601 look alike — only the number, the burst / the bots leaving tell): keep the 300 cap as decided, or let a huge army also stand wider / denser? P1 keeps the cap.
- **BOT BLITZ P2 — THE OWNER'S DECISIONS (Ben, Dec 24; they replace what they contradict above):**
  - **START AS ONE:** every run starts with ONE bot (the hero) and a PISTOL; the army grows from him. The opening is SAFE: only good gates (and nothing that can take bots) until the army
    reaches ~10, so no run dies in its first seconds.
  - **GUN GATES:** the army's gun is a PERMANENT level that climbs through gun gates: PISTOL (slow single shots) → RIFLE (automatic) → MINIGUN (a rotary stream). A pair may offer a GUN vs BOTS
    choice (RIFLE | ×2): firepower vs numbers is a core decision. Damage = firing columns (capped at ~12) × the gun's damage rate.
  - **SUPPLY PODS = SHORT SPECIALS** on top of the gun: ROCKETS, ARC LASER (~10 s each), SHIELD (~8 s), MAG-PULL (~10 s).
  - **RUN LENGTH** (replaces the 90 s target): average run ~2 min, good runs 3–4 min, the END BOSS at ~4:00 (top ~5 % of runs), almost nobody past ~6. No hard cap. Tuned in P3.
  - **NO DAY / NIGHT:** ZONES are the looks. Zone 1 = DEEP SPACE (the old night look, bloom), zone 2 = MARS (the old day look). No AUTO / real sun, no `?look`. BOT BLITZ ignores the match kit's
    day / night switch (an exception like THE BOUNCER). P3: the run moves through the zones as you go further; P5 adds zones 3–4.
  - **GATE COLOURS:** good (+ × and gun gates) = ELECTRIC BLUE (a saturated royal blue, clearly not the army's cyan and not purple), bad (− ÷) = hot RED. Replaces gold.
  - **A HUGE ARMY STANDS WIDER** (answers P1's OPEN FOR BEN): past 300 the army keeps getting wider on a slowing curve up to a maximum (near the full lane at ~5,000); the bodies spread and
    grow to fill it. Wider = harder to dodge (a real cost).
  - **SOLO ENDLESS is the MAIN mode (P3):** random courses that are equally fair (a difficulty budget per distance + an automatic sector check that rerolls too-easy / too-hard sectors);
    all-time board, YOUR TABLE, YOUR BEST. The DAILY stays too (P4).
  - **THE END BOSS (P3):** at ~4:00 an alien boss WARSHIP (its own model, not the mothership — Ben is picking it from Meshy previews). Lose = the run ends with what you banked + a REACHED THE
    BOSS mark; beat it = a big bank, then OVERTIME (new look, faster, waypoints worth more) until you die.
  - Enemies keep EMPTY display names (Ben names them later). Rogues are MAGENTA (green, magenta, purple belong to the enemies; never cyan, blue or red on an enemy body).
- **BOT BLITZ P2 — THE ADD-ON (Ben, Dec 24, FINAL; where it differs from the above, this wins):**
  - **THE HEART OF THE GAME: mental math under time pressure.** Every pair has a right and a wrong answer. A wrong one usually means you gained less, sometimes that you lost more, now and then
    that you die.
  - **+ and − gates COUNT AS YOU SHOOT, × and ÷ are LOCKED** (replaces the one-level meter): one hit = 1, live (−10 … 0, +1 …); a pair lights up ~2 s (14.4 units) before the army, only the nearest one,
    and counts only while lit. × ÷ = solid metal, shots spark off. Fire lands where it points: a wide army splits it. One approach: 1 bot + PISTOL ≈ +5, 30 + RIFLE ≈ +20, 300 + MINIGUN ≈ +60 (≈ 40
    faced). Later a hit may be worth more, by course distance, NEVER by army size. Exactly 0 is white and does nothing; the colour AND the frame's shape change together, never a red-blue blend.
  - **TRICKY PAIRS:** after full fire at the expected army the two results differ by ~25 % early, 15 % middle, 12 % later, never under 10 %; one easy pair in ~six; about half the time the + / − side loses as
    printed but wins if shot well. The course NEVER adapts to the player; of every three pairs one is aimed at 0.7 ×, one at 1 ×, one at 1.4 × the expected army. Round numbers, mostly × 2 / ÷ 2; no − or ÷
    before ~0:25; each × 2 is paid back by about one ÷ 2 or big −. Wrong pick mild / painful / deadly ≈ 85 / 15 / 0 early, 60 / 30 / 10 late; deadly = easy math, seen in time, never with rocks.
  - **ROLLING ROCKS replace the vault walls:** 4 lanes, ~1.9 units wide, ~2.4 units a second, seen ≥ 3 s, a big white number, a hit takes 1; it costs the number left × the share of the rock you cover (under
    0.3 units is free), once. ~6–8 at 10 bots, 25–40 at 100, 40–60 at 300; ≤ 2 abreast early, 3 later, never 4. Charcoal + amber cracks; one in five gold (stray bots or a special). Alone first, later over an
    EASY pair, ≥ 3 units clear of a gate's numbers.
  - **"+15 MORE"** small + white on the side you missed for ~0.7 s, no buzz, no shake.
  - **GUNS:** PISTOL → RIFLE permanent; MINIGUN TIMED (10 s, then RIFLE; the ring under the army drains; refreshes, never stacks).
  - **STEERING:** the centre can always move ≥ 1.2 units each way; past 300 wider up to a half width of 3.9, then longer; the edge squashes at a rail; contact = the drawn shape; the centre's speed is capped.
  - **READABLE:** hard math OR hard dodging, never both. At most two rocks while a pair is lit. Enemies ≤ ~3.5 units tall, never over the next pair's numbers. Stomp warnings MAGENTA, never red. The walker
    never slides.
  - **THE BOTS must read as robots at phone size** (bright blue, a bold glowing white band seen from behind, feet, clear gaps). **THE ROGUES get their own spiky shape**, ≤ 80 drawn.
  - **PODS: ROCKETS, SHIELD, ARC LASER = chain lightning** (3–4 targets, separate strikes, ≤ 3 big flashes a second). MAG-PULL is OUT.
  - **DON'T BUILD YET — SCORE:** distance rolled + the army banked at each waypoint ("army at death" is dropped, it is always 0). END CARD LATER: picks right (31 OF 38) + bots missed. **NEXT PASS P2B** = MEGA BOT
    (the army joins into one giant, narrow robot for ~8 s, then bursts back) + LASER GATES (red beams with a gap; bots outside it are cut). IDEA FOR LATER: a switch you shoot that funnels enemies into your
    fire. Then sound, P3A (endless, scoring, boards, tuning), P3B (boss + OVERTIME).
- **BOT BLITZ — THE SOUND (Ben, Dec 24):** he picked every sound (ElevenLabs takes, Downloads\NEON\botblitz-audio; the list: docs/botblitz.md "THE SOUND").
  - **NO NEW MUSIC:** the game uses the site's existing music once it joins the site; the lab has none.
  - **THE DING:** a slot-machine ding on every shot that raises a gate, its pitch climbing; a jackpot when a gate goes red to blue. A deep arcade announcer, the versions WITH WEIGHT.
  - **THE ZONES' TRACK COLOURS (P3A):** 1 deep space = dark blue + cyan rails · 2 Mars = pale stone · 3 the alien city = charcoal + gold rails · 4 the black hole = near-black + white-gold edges ·
    OVERTIME = black glass + white streaks. Gates and bots keep their colours in every zone.
  - **DAILY TRIES:** undecided (1 or 3).
- **BOT BLITZ P2B — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - **RED GATES CAN TURN BLUE:** small ones if you commit early and stay on them, big ones only shrink. A good player gets about 1-2 jackpots in a 2-minute run.
  - **ROCKS can really be shot:** line up early and it pays.
  - **"Always the locked gate" must be a bad plan.**
  - **MEGA BOT** = a rare supply pod, 8 s. **LASER GATES** = a tax on a wide army, never a run-ender.
- **BOT BLITZ P3A — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - **LOCKED GATES (× and ÷) ARE GRAY BULLETPROOF STEEL; + and − are glowing coloured glass.** Gray metal = locked, colour = shoot it.
  - **SCORE = distance rolled + the army banked at every mothership stop** (you keep the bots).
  - **The run speeds up gently.** MEGA BOT is bigger. × / ÷ is the wrong pick at most ~62 % of the time.
  - **ORDER:** P3A endless + zones + score · P3B leaderboards, the chase, the full end card · P3C boss + OVERTIME · P4 daily · P5 cards, enemy names, polish.
- **BOT BLITZ P3B — THE OWNER'S DECISIONS (Ben, Dec 24; after five real runs: it looks amazing, sounds good, feels smooth, but it is too easy, there is too little to dodge and "it doesn't have that special hook yet"):**
  - **THE HOOK: GRAY HUNTS YOU, THEN MEGA BOT SMASHES IT.** Gray steel can never be shot, anywhere in the game: gates or rocks. You dodge it all run, then you turn giant and crush it.
  - **"Hard math OR hard dodging, never both" is RETIRED.** The new rule: ONE danger at a time beside a pair, and it never covers the numbers.
  - **WEAPON GATES are steel too,** like × and ÷.
  - **A typical run is about 2:30.**
  - **ORDER (replaces P3A's):** P3B the hunt · P3C BLITZ (five right in a row) + GUARDED GATES · P3D boss + OVERTIME · P3E leaderboards · P4 daily · P5 cards, enemy names, polish.
- **BOT BLITZ P3C — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - **THE LEADER:** the first bot is YOU. About 2.2 to 2.5 times a drone's size, white body with a blue band, always at the army's true centre. The small blue drones group around him, join and die.
  - **ARMOUR:** edge hits only cost drones. A direct hit on the leader, or losing the last drone, cracks his armour. A second one while cracked ends the run. The mothership or a SHIELD repairs him.
  - **MEGA BOT's laser goes through EVERYTHING,** gray steel included.
  - **ONE COLOUR, ONE MEANING:** blue + white = yours, red = bad (gates, losses, damage), gold = a prize, gray = can't be shot, green = jelly, pink = the magenta army only. No new purple; the saucer, the walker
    and the Deep Space painting stay until they are replaced.
  - **Weapon gates:** gold frame on the gray steel plate, the gun and its name stay dark.
  - **The mothership is blue and white** (he approved a picture).
  - **The warp takes the colour of the zone it leads to.** Never purple.
  - **Bots gained or lost always say BOTS** ("+26 BOTS", "-54 BOTS").
  - **The score is ten times bigger:** 10 a unit rolled, 10 a bot banked.
  - If the armour makes the game too easy, he is fine with changing or dropping it.
  - **ORDER (replaces P3B's):** P3C the leader · P3D the UFO as the villain with missiles, the orange BRUTE (replaces the walker; comes when you hold a special) · P3E AVALANCHE, RAMPAGE (five or more right picks in a
    row), bodyguards, the frozen moon + storm world zones, a better end card · then the boss + OVERTIME, leaderboards, the daily, polish. Guarded gates after the boss.
- **BOT BLITZ P3D — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - He played P3C: "everything else looks good". He loves how the laser shreds.
  - **MEGA BOT's laser: not endless.** It ends about 3/4 of the way up the road you can see, and it must look like a beam in the air, not like a lane painted on the road.
  - **THE UFO IS THE VILLAIN:** black with neon green. He locks onto you and fires missiles you must dodge, then swoops in to steal bots. Shoot him down before he leaves and they rain back. If he gets away, they are gone for good.
  - **MORE BRUTES:** a big orange bruiser. He comes when you get the minigun, lightning or rockets, so there is always something to hit, and MEGA BOT smashes him too. The purple walker is gone for good.
  - The second brute (steel door) comes in P3E.
  - **ORDER (replaces P3C's):** P3D the hunters · P3E AVALANCHE, RAMPAGE, bodyguards, the frozen moon + storm world, the second brute, a better end card · then the boss + OVERTIME, leaderboards, the daily, polish.
- **BOT BLITZ P3E — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - He played P3D: "looks, plays, feels, sounds amazing", but TOO EASY: 5:38 on his first run (score 37,594, best before 33,388). The human-like player we tuned with lasts 2:20: he was far too weak.
  - **From now on the game is tuned with TWO players:** BEN (lasts about 5:20 on P3D) and the human-like one. Goal for BEN: a typical run of 3:00 to 3:30, about one run in five past 4:00, where the boss will stand.
  - **Never bigger single hits.** Harder = closer math, faster, more to dodge.
  - **MEGA BOT gets three weapons,** another one each time he appears: laser, ground slam, missile storm.
  - **Whenever the leader's armor is really repaired, the screen says ARMOR REPAIRED.**
  - **Best scores start fresh with this pass.**
  - The better end card moves to the boss pass. Bodyguards are on hold: they make the game easier.
  - **ORDER (replaces P3D's):** P3E AVALANCHE, RAMPAGE, the door brute, MEGA BOT's three weapons, the frozen moon + storm world · then the boss + OVERTIME + the end card, leaderboards, the daily, polish.
- **BOT BLITZ P3F — THE OWNER'S DECISIONS (Ben, Dec 24):**
  - He played P3E: 4:18, 26,404 points. "It felt alright. Looks, feels, sounds beautiful." No other gameplay changes before he has fought the boss. RAMPAGE stays at seven right picks.
  - **THE BOSS** comes at about 4:00 at the Black Hole: two claws, then the core with the MEGA LASER. A win = 10,000 points and **OVERTIME**, where everything counts double until you die. Too weak: he gets away, no bonus, the run goes on.
  - The bot that plays like Ben should win about half of its fights. A first-time player usually loses.
  - The fight lasts about 54 seconds. Ben: "a little on the long side", he tries it first and tweaks it after.
  - Only the leader's place decides what is hit, at the claws and at the door brute. Ben did not notice that with a big crowd, so it must be SEEN: all fire bends to the target.
  - A SHIELD pod just before the boss may repair the leader. Ships still don't repair after the 4th.
  - **ORDER (replaces P3E's):** P3F the boss + OVERTIME + the end card · then a wall of four numbered rocks that can't be dodged, only shot through (Ben's idea) · then leaderboards, the daily, polish (ask Ben about enemy names there), go live.
- **BOT BLITZ P3G — THE OWNER'S DECISIONS (Ben, Dec 25):**
  - He fought the boss once: he got away. The boss's rules, health and lasers stay as they are until Ben has played more.
  - **THE WALL (his idea):** four rocks come at you in one row. You can't dodge them, you have to shoot your way through.
  - Fixes from the review of P3F: BOSS! bigger, his head clear of the score, his broken claw on the BOSS DESTROYED card.
  - **NEXT:** leaderboards, the daily, polish (ask Ben about enemy names there), go live.
- **BOT BLITZ P4A — THE OWNER'S DECISIONS (Ben, Dec 25):**
  - **A LEADERBOARD LIKE JAYWALK'S:** solo, every run its own random course, best score against everyone, plus YOUR TABLE (friends). "I got to beat Bill's high score."
  - **The game joins the site HIDDEN:** only the owner can play it until go-live.
  - **THE NEXT RIVAL:** the end card says "BILL · 640 TO GO"; during a run the small word SCORE does the same when he is near.
  - **THE WALL:** a right pick costs no bots. With a big army the four numbers are close together.
  - No share card yet, no "beat my run" link, no multiplayer, no new music.
  - **FROM NOW ON every change of the game's rules starts a fresh board.**
  - **NEXT:** the daily (the dailies chat checks first; BORDERLINE has the spot beside JAYWALK now, so BOT BLITZ needs another partner), polish + share card (ask Ben about enemy names), go live.
- **BOT BLITZ P4B, THE OWNER'S DECISIONS (Ben, Dec 25), after a review by six people:**
  - ✓ BUILT Dec 25 (docs/games/passes/botblitz-p4b.md). Two targets not met: most boss wins still fall into his last seconds, and 0.63 saves a run instead of about one.
  - What they found: every run was the same show in the same order; the army peaked at one minute and then melted (typically 60 bots at 2:00, 26 at 3:00); its size hardly mattered for staying alive; nearly half of the bot runs ended within the same ten seconds.
  - SHUFFLED RUNS, A BIGGER ARMY (longer, not wider), THE ARMY SAVES YOU, NO CLIFF.
  - THE ARMY SAVES YOU: cracked and hit again with 200 bots or more, the bots take the hit: half of them are gone, he lives. Twice a run at most. The one agreed exception to "no bigger single hits". The four repairs by the ships stay as they are.
  - Voted out: more fire for a big army, x gates after every ship, buying repairs with bots, choosing a road, lasting upgrades. RAMPAGE stays at seven right picks.
  - No new enemy, weapon or zone. After this pass the rules are frozen unless Ben says otherwise.
  - **NEXT, P4C, THE BOSS AND THE LOOK:** his lasers become real beams in the air (today they lie flat on the road, Ben saw it), LAST CHANCE! before he leaves, shots that visibly bounce off his closed core, the new icon THE SQUAD, an iPhone that drops the graphics.
  - **P4D, THE FRIENDS:** a private test link for 3 or 4 friends, every test run kept, a file with all of them. P4C and P4D may run side by side.
  - Then the daily, polish + share card (ask Ben about enemy names), go live.
- **BOT BLITZ P4C, THE OWNER'S DECISIONS (Ben, Dec 25), after playing P4B:**
  - His army felt bigger and he fought to keep it: that part works and stays.
  - He did NOT know when the next hit would end his run. So the danger must be felt, not read: RED = one hit on him ends the run, BLUE = the army saves him.
  - The boss's lasers look like paint lying flat on the road. They become real beams through the air.
  - STORM WORLD looked cheap: bolts and swirl were painted in for good. New sky, real lightning as an effect. No thunder.
  - The shuffle was not even (THE WALL opened about half of the runs, THE BRUTE never). It becomes even.
  - The big army's tail has a hole behind the round crowd. It closes.
  - The boss's claws and rules stay. The words 200 BOTS SAVE YOU and LAST SAVE are replaced.
  - NEXT: P4D, HIS FRIENDS (private test link, kept runs, the icon THE SQUAD, lost graphics on an iPhone). Then no rule changes until about 20 real runs are in, then the daily, polish + share card (ask Ben about enemy names), go live.
- **BOT BLITZ P4D, THE OWNER'S DECISIONS (Ben, Dec 25), after the team's review of P4C (six marks, all 8 of 10):**
  - NO RULE CHANGES until about 30 real runs are in, from at least three friends, about 8 each. RULES stay 13, the board botblitz-r13 and its scores stay.
  - A PRIVATE TEST LINK: three or four friends play the hidden game, their scores on the same board. Everybody else sees nothing. Every test run is kept for 30 days, so real people can be compared with the test players.
  - WORDS: SAFE AT 200 BOTS stays (it only shows while it is true). LAST CHANCE! becomes HE'S GETTING AWAY!
  - THE ICON: THE SQUAD, the leader with two of his bots, no antenna, no yellow dot.
  - TO WATCH in the real runs, not to change now: avalanches end most of the good test player's runs; an army of 300 and more can be halved within 15 seconds; weaker players hardly ever meet THE BOSS.
  - PARKED: THE LOST ARMY (once a run every bot you lost comes back pink, each one you hit turns blue again; two groups, you can win back one) and THE PARADE (at every ship the camera shows the whole army, one for one).
  - NEXT: friends play; then the daily, polish + share card (ask Ben about enemy names), go live.
- **BOT BLITZ P4E, THE OWNER'S DECISIONS (Ben, Dec 25), after the team's review of P4D (marks 8 to 9 of 10):**
  - THE FIRST START comes before the friends: a friend has only one first impression. It took 10.7 s on 4G and 14.4 s on a slow line, on a dark screen that says DRAG LEFT OR RIGHT while dragging does nothing.
  - No rule changes: RULES stay 13, the board and its scores stay, until about 30 real runs are in.
  - THE END CARD says how close THE BOSS was, when a run ends in the last minute before him.
  - WAITS: THE PARADE (after the friends), avalanches (only if real players die there as often as the test player), THE LOST ARMY.
  - THE DAILY: the team votes for ONE try a day (Ben decides later).
  - NEXT: Ben plays on his iPhone, sends the link, about 30 runs of friends. The next review begins with their file.
- **BOT BLITZ P4F, THE OWNER'S DECISIONS (Ben, Dec 25 + 26), after his first full run on his iPhone (69,163 points, 5:40) and two rounds of the team:**
  - GREEN AND PINK CAN BE KILLED. Measured: of 6,687 groups 0 to 1 % were shot dead before they touched the army. His run: 340 pink ones, 18 shots in reach.
  - RAMPAGE IS A BUTTON (his idea), bottom left: he decides when. His five RAMPAGES had something to shoot for 3.6 of 25 seconds.
  - THE BOSS must be hard to beat. A strong player: about 1 in 3 without RAMPAGE, about 2 in 3 with one saved for his open core.
  - ONE SAVE a run instead of two: it pays for the stronger guns.
  - SPIKES on the gray drums (his idea). Spikes = dodge, number = shoot. Numbered rocks stay smooth.
  - NO POP-UP, no tutorial: short labels at the first meeting + HOW TO PLAY.
  - THE ANNOUNCER: a new BOT BLITZ (take A2), HE'S GETTING AWAY! (take A2). No BOSS DESTROYED!: OVERTIME is the yell for a win. The button's own sound: rampage-ready 1.
  - It stays a little mini game: no levels, no weapon upgrades. The rules change: a fresh board (RULES 14).
  - NEXT: Ben plays it once, then his friends get the link, then he decides whether it becomes a daily. WAITS: the UFO's strong beam, shots that stop at lit gates in front of a pod (his friends' runs decide), THE PARADE, THE LOST ARMY, enemy names.
- **BOT BLITZ P4G, THE OWNER'S DECISIONS (Ben, Dec 26 + 27), after his own runs and the first 13 runs of two friends (replayed exactly):**
  - THE BUTTON WAS NEVER SEEN. RAMPAGE was full in 12 of the friends' 13 runs and never pressed. A friend: "Never even saw it." Ben steers with his left thumb: the button lay under it, and its gold looked dull. New: a bright, sparkling gold 3D gun, on the side away from the thumb, and it first appears where the eyes are.
  - THE UFO'S TARGET: 13 of 20 direct hits landed on a player who had hardly moved: nobody saw that it had locked. White while it follows, flashing red from the lock, 1 second to get out. The missile keeps its size. Red on the road is allowed for this one thing (Ben overrules P3C's "never red").
  - PINK MUST DIE when you face it: 3 of 55 groups did.
  - THE HORDE, once a run: pink from rail to rail in two halves with two numbers. Pick a side, or press the RAMPAGE you earned.
  - It stays hard, and it stays a little mini game: no levels, no upgrades, no giant multipliers. The rules change: RULES 15, a fresh board.
  - NEXT: A CONTROLLER (Ben; a pass of its own, because it touches the pad kit that JAYWALK, HIGH RISE and SIDEWAYS share: an analog channel, RT as its own press), PRIZES ON THE ROCK WALL (some of the four rocks carry a gold prize, the weakest none), SWITCH GATES. Then the daily question. WAITS: THE LOST ARMY, THE PARADE, enemy names.
- **BOT BLITZ P4H, THE OWNER'S DECISIONS (Ben, Dec 27, after his first run of P4G + the team's review, 8 of 10 from all six):**
  - His friends don't play again before this pass is live: everybody has only one first look, so the gun has to be right first.
  - THE GUN'S PLACE IS RIGHT (Ben, on his iPhone): don't move it. It must be MUCH BRIGHTER GOLD, on a dark plate with a gold rim (he left that to the team). He likes MOVE!.
  - It always makes its entrance in the middle and can be tapped there. The first time RAMPAGE is ready the game slows down for a moment, three times at most, until his first tap. No pop-up, nothing to read but TAP!.
  - THE HORDE: a flood, not drill rows; a wrong half must hurt.
  - BEGINNERS: in two of four first runs the red gate at 0:25 took the whole army. It leaves a quarter at least.
  - THE SUMS PAY: × was the right pick 88 % of the time between 1:00 and 2:45. It must be worth doing the sum.
  - Only polish: no controller, no prizes on the wall, no switch gates in this pass. They come after his friends have played.
- **BOT BLITZ P4I, THE OWNER'S DECISIONS (Ben, Dec 27, after he played P4H; the team looked at the top crowd runners and their players' reviews):**
  - "It looks beautiful. It sounds beautiful. It's very smooth. It plays good. It's just not there yet. It's missing something": very few enemies, just gates and barrels; RAMPAGE twice with nothing to use it on; the avalanche is slow and dull.
  - THE ROAD GETS AN ENEMY: pink keeps coming. In 20 real runs an enemy was in reach 30 % of the time; the goal is about 55 to 60 %. Tricky close math stays the heart: the numbers on the gates are always readable.
  - THE AVALANCHE is fast and strictly left, right, left, right.
  - THE AMBUSH (his idea): within 5 seconds of having the FIRST RAMPAGE of a run he gets into a situation where he needs it, or he almost dies. The road is almost never free that fast, so the next mothership brings that first gun. Only the first: AFTER IT NOTHING EVER FORCES HIM, HE CAN ALWAYS SAVE A RAMPAGE FOR THE BOSS (his rule).
  - NEXT, not in this pass: P4J NO WAY BACK (his idea: concrete barriers behind a pair, the same squad in both halves, seen before he picks, about 3 s, once a ship; ARMOR CRACKED! + how it gets repaired). P4K: THE UFO (SHOOT THE UFO!, half the army at most, a little less health until 3:30) + one SHIELD about 3:00 for a cracked leader. Then his friends play. Later: guarded gates, a prize on top of a rock, pick one of two.
- **BOT BLITZ P4I-2, THE OWNER'S DECISIONS (Ben, Dec 28, after he played P4I: 134,146 points, 6:26, THE BOSS beaten):**
  - THE AVALANCHE "is better": it stays exactly as it is, the late ones too.
  - THE AMBUSH: "I don't even know what that is ... it wasn't impressionable." It had no word on the screen, and pressed at once the wall melted in 0.7 s, far away. It gets a word, AMBUSH!, and a finish right in front of him.
  - THE ROAD: "I don't know." If the fight had worked he would have felt it. Pink must look like an army coming at him.
  - NEXT, not in this pass: P4J NO WAY BACK (his concrete barriers + ARMOR CRACKED!), then P4K THE UFO + one SHIELD, then his friends play.
- **BOT BLITZ P4J, THE OWNER'S DECISIONS (Ben, Dec 28, after he played P4I-2: 61,018 points, 5:22):**
  - NO WAY BACK is his idea: "they're just concrete barriers. So it forces you to commit ... you either die or you shoot your way through it."
  - "I'm not scared because I played this so many times. I'm definitely playing more careful." The way back from 1 bot stays as easy as it is.
  - His replayed run: the first gun was full at 0:38 and came at 2:50, because a minigun and two avalanches stood behind the ships. A gate showed -150 and became -270; a +1 became +260, and the x2 he took beside it was suddenly the worse one.
  - THE TEAM'S CALL: the toll of an ignored group stays 5 / 10 / 15 % (more hardly changed anything in a trial).
  - NEXT, not in this pass: P4K = ARMOR CRACKED! + how it is repaired, THE UFO, one SHIELD at about 3:00, and three small ones: the MINIGUN's white ring becomes a tag with a bar beside the count; the ambush's number stands above the wall, smaller; the gold gun stays bright when he did not press. Then his friends play.

- **BOT BLITZ P4K, THE OWNER'S WORDS (Ben, Dec 28, after he played P4J: 68,451 points, 3:37):**
  - "I'm still not seeing an entire army group flood of people. I don't see why that's so hard to do. Just like a whole entire road is full of them, the pink ones, or something that you can easily shoot and kill." THIS IS THE PASS. He met THE HORDE at 2:13 of that run and still says he has never seen a flood: it had two numbers and a gap, it was a sum. He asked for a crowd to mow down.
  - "The wall was definitely hard to see the concrete barrier. The first one ... I completely missed it." (Replay: 1,146 bots, the wrong gate, 154 left.)
  - "I don't get why some of the pink ones die right away and some don't die. When I shoot them." And he does not know why the little green ones are so hard to kill.
  - "I like the avalanche. The left right left right feels good. Especially the faster ones that was fun." It stays exactly as it is.
  - THE TEAM'S CALLS, not his: THE BOSS about 30 s earlier; two barriers a run instead of five, because floods and barriers take turns.
  - NEXT, not in this pass: P4L = THE UFO (a hint to stay under him, half the army at most), ARMOR CRACKED! + how it is repaired, the minigun's ring, the ambush's number, the bright gun, SHOOT PINK! never right after he fought pink, floods in overtime. Then his friends play.

- **BOT BLITZ P4L, THE OWNER'S WORDS (Ben, Dec 28):**
  - On the drawing of the flood: "That's the flood I'm talking about." "I just think we should rely less on like math problems and more on skill. We should still have the math problems, but like that avalanche was fun because you had to go left, right."
  - THE GIANT: "Black with like a big red eye. I want it to be giant though. Towering above everything." "You shoot the chunks of its feet out and it keeps getting lower, lower, lower." "If you hit the button, it freezes ... then that way you can have the time to shoot the segments of its legs down until you see the eye exposed, then you can shoot the eye. Otherwise, if you miss that button, you have to dodge his feet, and then it takes a chunk out of your army."
  - THE TEAM'S CALLS, not his: he runs over the button (no jump, no shot at it); once a run; three pieces; the giant takes the place of pairs of gates; the plain flood stays easy.
  - NEXT: Ben and three or four friends play this version, without help. The sign that it is fun: they start another run by themselves. No further pass is planned before that.

## BORDERLINE (Ben, Dec 24)
- **A geography DAILY, daily only.** Runs every other day in one of the six daily slots. Solo + multiplayer are PARKED: the questions + maps stay separate from the daily's wrapper so they can plug in
  later; nothing is built for them now.
- **20 questions, one try, the same for everyone:** (1) WORLD, 5 stops: name the country, then its capital. (2) AMERICA: find 5 named states on a blank map, then LOCK IN. (3) Name the capitals of those
  same 5 states.
- Four choices, 8 s each; about 25 s for the five states. Easy to brutal inside each set; a typical player should get about 12 of 20.
- **Score = number right.** Time only breaks ties, and only answering time counts. Daily points follow the site's normal rule (the dailies chat owns the curve).
- Countries are dealt like a deck. One of the 5 each day is a country many players missed recently, with no label. Tiny, disputed and multi-capital countries are left out.
- **SOLID = right, HOLLOW = missed, everywhere.** On a miss, show the player's wrong pick on the map. Never fade the map to black.
- Never put the day's countries or answers in the share picture.
- **LOOKS:** skins that rotate by day (the same for everyone that day) replace day / night. HOLOGRAM first, REAL EARTH before go-live, a third undecided.
- One long spin, then quick hops. A tap skips a reveal.
- The older `Downloads\NEON\globe-spin\BRIEF.md` is background only: where it differs, this section wins.
- **After P1 (Ben, Dec 24):** he likes the look and it was fun, but it zoomed in too fast and too close to see the neighbours. THE COUNTRY QUESTION MUST SHOW WHERE YOU ARE; the close-up belongs to the
  capital question. The capitals stay as hard as they are. The big colour wave stays the default until he says otherwise.
- **THE SOUNDS (Ben, Dec 24): no music, no announcer.** His 17 picks (`Downloads\NEON\borderline-audio`): spin-whoosh 1 · tick 1 · lock 2 · drop 1 · tap 2 · pulse 1 · right 1 · wrong 1 · wave 1 · capital 1 ·
  burst 2 · place 1 · unplace 2 · lockin 2 · reveal-note 1 · finish 1 · perfect 2.
- **After P2 (Ben, Dec 24):** fun, beautiful, plays well. He was rushed on the last two states.
- **FINDING THE FIVE STATES: one clock of 45 s** (replaces "about 25 s" above). Names + LOCK IN stay. No clock that resets, no placing without names.
- **PINCH zooms the states map**, a simple version: about 2x, no dragging the map about. Hold-to-zoom stays for one thumb.
- **NEIGHBOUR NAMES at the country reveal**, right or wrong: at most 4, quiet, only where they fit. Not on the states map.
- **LIME = RIGHT, nothing else**, once the results are being told.
- Two countries that touch, or that give away each other's answers, never come in the same run.
- The country question's distance stays as in P2 (mid). The gold wave stays BIG. Both settled.
- **LOOKS: about 8 instead of 3**, really different from each other, rotating by day: HOLOGRAM · DEEP SEA (black-blue, aqua → coral) · AURORA (near-black green, emerald → violet) · CANDY (hot pink, purple → cyan) ·
  BLACKOUT (black, white lines → electric blue) · SUNRISE (bright peach, cream → magenta dusk) · ICE (white, pale blue → midnight navy) · REAL EARTH (day → city lights). The answer colour may change
  with the look. Solid = right, hollow = missed in every one.
- **ORDER:** P3 this · P4 the looks 2 to 7 with a lab switch, weak ones dropped · P5 REAL EARTH · then the logo, the real end screen (tap to see what you missed) and the daily itself.
- **After P3 (Ben, Dec 24):** looks and plays good. It is tough and is supposed to be: leave the difficulty.
- **THE TITLE:** BORDER over LINE, split by a real border (France and Spain). Drawn by the game, no Grok picture. He approved the picture.
- **A MISS** (changes the old rule "solid = right, hollow = missed" ON THE MAP ONLY): the right place is always the brightest thing, filled in the answer colour; the player's wrong pick is only an outline.
  In the header, the buttons and the end screen, solid = right and hollow = missed stays.
- **MULTIPLAYER IS NO LONGER PARKED** (replaces "Solo + multiplayer are PARKED" above): 2 to 8 players, the same 20 questions at the same moment. While answering you see only who has locked in; at the
  reveal everyone's marker lands on the answer they picked; it moves on when all have answered. Right answers only, time breaks ties. A scoreboard at the end.
- **NO LEADERBOARD** for this game. The daily counts as a normal daily. Practice = a room of one, nothing saved.
- **THE CASINO SPIN (Ben, Dec 24, sent while P4 was built):** "a lot more countries lit up and flashing, all over, then it slows down and settles on one, like a game in a casino". 15 to 25 lit at once from the first moment, in the look's own colours; then fewer and fewer;
  the last 4 to 6 jumps one by one near the real one, a beat of doubt, then it slams onto it in the answer colour with the lock. 3.5 / 1.9 / 2.8 s. Never the answer early, never the whole globe on and off, no country more than 3 times a second.
- **ORDER** (replaces the one above): P4 this · the daily (server first, then the end screen + going live) · multiplayer (two passes) · REAL EARTH last, after going live.
- **After P4 (Ben, Dec 24):** "Everything looks good." **DEEP SEA is OUT** (too close to CANDY, its red half feels like danger). **Six looks stay:** HOLOGRAM, AURORA, CANDY, BLACKOUT, SUNRISE, ICE, later REAL EARTH. The clock keeps the look's answer colour.
- **THE SPIN must be much louder.**
- **THE DAILY:** 20 questions, the same for everyone, ONE try, judged by the server. Score = right answers, answering time breaks ties. The clock of a question that is on screen keeps running if you leave; you come back to the next one.
- **THE POINTS** (the dailies chat, Dec 24): 0 right = 10, 4 = 20, 12 = 67, 20 = 100, straight lines between. An estimate: checked against real runs after two weeks, a change only from a Monday.
- **NOT NOW:** bringing back a country many people missed (too few players for it to mean anything).
- **It alternates every other day with FREEFALL**, on COAST CLEAR's days, BORDERLINE first. Target: live Wed Dec 30, when part B is done. If B is late: the next COAST CLEAR day. It shares FREEFALL's ticket orange (night #ffa53a, day #c46c00).
- **ORDER** (replaces the one above): DAILY A (the server, hidden, + the louder spin) · DAILY B (the real end screen with the much bigger globe, the ticket, share, going live) · multiplayer (two passes) · REAL EARTH.
- **After DAILY A (Ben, Dec 24, on his iPhone):** "The spin is great." It stays.
- **GO LIVE: MONDAY DEC 28 2026** (`d20261228`, a COAST CLEAR day), not Dec 30 (replaces the target above). If part B is not live and green by Sunday night: Wed Dec 30.
- **Picking a small Northeast state was too hard** (Connecticut): THE NORTHEAST FILLS THE MAP (FIX 1). Turning the phone sideways was looked at and dropped: a web page cannot force it on an iPhone, and the map gets smaller.
- **Countries get 10 s.** Capitals and state capitals stay at 8 s, the five states at 45 s.
- **A state rests 7 games**, not 10 (with 10 the same five always came back together).
- **A brand-new account sees the right answers** like everyone else.
- **THE END SCREEN for part B is approved as drawn:** the globe about 1.8 times as wide as now, running off both sides and filling the top half, turning slowly, the countries you got right lit (never in the shared picture); the score much bigger over the
  globe's lower edge, the globe fading behind it; the four rows; "Tap a mark to see the answer"; SHARE, then BACK TO THE DAILIES.
- **THE ICON for part B is EARTH** (blue ring, green land), not the desk globe. Its drawing comes with part B's prompt.
- **THE LOOKS outside the daily** (solo + multiplayer, later): the first game starts on a random look, each further game goes one step round the circle, never the same one twice in a row. In a room everyone has the same look.
- **THE POINTS stay.** Check them against real runs on Monday Jan 11 2027.
- **ORDER** (replaces the one above): FIX 1 (this) · DAILY B · multiplayer (two passes, solo in the first) · REAL EARTH.
- **THE ROTATION CHANGED (Ben, Dec 24, checked by the dailies chat): BORDERLINE takes turns with JAYWALK, not with FREEFALL** ("for a repetitive game, FREEFALL plays better than JAYWALK"; replaces "It alternates every other day with FREEFALL" above).
  FREEFALL stays every day for now. When BOT BLITZ's daily goes live it takes turns with FREEFALL: BOT BLITZ on COAST CLEAR's days, FREEFALL on GLOW WORDS' days, in FREEFALL's slot and orange.
- **GO LIVE: Mon Dec 28 2026, 4 am New York** (`d20261228`), BORDERLINE first.
- **BORDERLINE's slot is JAYWALK's** (order 4), its ticket JAYWALK's red (night #ff4058, day #d01f35). The EARTH icon keeps its own blue and green.
- **THE END SCREEN, after the team's check (Ben, Dec 24):** the big "16 of 20", under it "84 points · Back Wednesday"; the answering time leaves this screen and stays in the lists, where it breaks ties. Missed countries stand on the globe as an outline. "Tap an empty box to see what you missed."
- **Rhode Island and Delaware no longer take their neighbours' land** (FIX 1's reach was too much).
- **A miss among the five states is shown for 2 s**, not 1.5.
- **The site's own mood music plays quietly under the daily**; no new music files (replaces "no music" above, for the daily).
- **A daily that takes turns never promises "4 am tomorrow":** it names the day it is really back (COAST CLEAR, JAYWALK, SIDEWAYS, BORDERLINE).
- **ORDER** (replaces the one above): this pass (DAILY B), multiplayer (two passes, solo in the first), REAL EARTH.
- **After DAILY B (Ben, Dec 25):** "Everything looks good." A tapped state stays words alone. A tapped MISSED country becomes a bright outline, not filled. The missed countries' outline goes from 2 to 3 pt.
- **MULTIPLAYER, as decided Dec 24:** 2 to 8 players, the same 20 questions at the same moment; you see only WHO has locked in, never what; it goes on when all have answered or the clock is out; the most right answers win,
  answering time only breaks a tie; a scoreboard at the end; NO leaderboard.
- **MULTIPLAYER, after the team's check (Ben, Dec 25):** on the states map the last one still placing gets 10 s once all the others have locked in (15 s with two players), with a clear warning. Every reveal lasts the same for
  everyone, no skipping. A row of player squares in the header. The scoreboard says a time only where it broke a tie. Solo says "Best tonight: 14", never saved. Levels and the streak come with the second pass.
- **SOLO is the same game with one player:** again and again, nothing ranked, nothing saved.
- **THE LOOKS outside the daily:** a room's first match starts on a random look, each further match goes one step round the circle (`look.js#ORDER`); solo the same, and the phone remembers its last look, so a new visit never starts on it.
- **NO REPEATS:** a room does not see a country or a state again until its group has been through.
- **TWO PASSES:** this one (MP-1) = the match, solo, the rules, hidden. The second = everyone's markers on what they picked, the big-globe scoreboard told from last place to first, levels + streak with the server's own check, going live in GAMES.
  Both stay hidden until the second is done.
- **ORDER** (replaces the one above): multiplayer 1 (this) · multiplayer 2 · REAL EARTH.
- **THE SMALL STATES (Ben, Dec 25, on his phone):** in the open Northeast map the state he needed sat in the bottom left corner, hard to see and hard to pick (Maryland; Rhode Island is small too). In Maryland's capital question its lower half faded away.
  Approved: in the open map the big neighbours go darker and the eight small states get a brighter border; hold and pinch zoom there too; a pinch on the Northeast of the big map opens it; the asked state never fades. The open map is NOT made smaller.
- **THE LOGO'S LINE (Ben, Dec 25):** the line between BORDER and LINE must be more prominent, and bright while it traces; "the tracing effect is important". Approved: a thicker line in the look's own colour, a bright spark with a glowing tail
  along the border every 4 s, a slower first draw, a coloured spark on the pale looks.
- **THE TEAM'S FINAL LOOK (Ben, Dec 25, approved):** the map gives away state capitals = fixed before Monday; "Tap to go on" once; the ticket says what the game is; an honest no-signal line; no stray map pieces round the asked state.
- **REAL EARTH IS CUT (Ben, Dec 25).** Six looks it is. It is off the roadmap.
- **WITH THE SECOND MULTIPLAYER PASS:** the end screen pays off (the boxes fill while the number counts up). After that pass BORDERLINE is finished; on Jan 11 only the points are checked.
- **ORDER** (replaces the one above): FIX 2 (this) · multiplayer 2 with the end screen's payoff · done.
- **BORDERLINE GETS OPTIONS (Ben, Dec 25), for solo + a match; THE DAILY NEVER CHANGES.** ONE LIST, one tap: THE FULL GAME (the default: the same shape as the daily, 20 questions; never called "daily" on the screen, or people think
  it is the real one) · THE WHOLE WORLD · AFRICA 44 · ASIA + OCEANIA 42 · EUROPE 37 · THE AMERICAS 24 · THE 50 STATES. All but the first: a round of 5 places, name then capital = 10 questions.
- **WHO CHOOSES:** in a match the host picks and everybody sees it before the start. Solo remembers the last choice. The list says that some countries are left out (South Africa has three capitals).
- **THE GLOBE WITH A CONTINENT:** one big spin first, it stops with the continent in the middle; only that continent's countries flash; the light lands on one; a slow zoom in. For the next four it eases back out to the whole continent,
  the lights flash again, it zooms in. Europe is small: the globe comes closer. Asia + Oceania does not fit one side: the globe drifts toward the next country while the lights flash.
- **OPTIONS 2 = STUDY (solo):** a switch 5 AT A TIME / STUDY ALL 44; no clock; a missed one comes back about five places later until name and capital are both right; quick glides after the first show; quit any time and GO ON;
  the map fills in: won = lit, calmer, stays lit; missed or half right = dark with a bright outline; every fifth place the camera backs out; a name on the whole map only where it fits inside its country, all names hidden while a
  question stands; the end: a wave of light, "31 right first time", tap a country for its name. Missed ones do NOT come back in the rounds of five.
- **OPTIONS 3 = THE 50 STATES:** a state lights up, name it from four, then its capital; a slight zoom (1.5x) for most, the Northeast opens by itself for the eight small ones; STUDY for the 50 too. The daily and THE FULL GAME keep the placing.
- **THEN MULTIPLAYER PASS 2** (friends' picks, the scoreboard, the end's payoff, rematch, levels, going live in GAMES), then BORDERLINE is finished.
- **A PLACED STATE ON SUNRISE AND ICE** gets a stronger colour (it looked switched off).
- **ORDER** (replaces the one above): OPTIONS 1 (this: the list, the rounds of five, the continents) · OPTIONS 2 (STUDY) · OPTIONS 3 (THE 50 STATES) · multiplayer 2 · done.
- **OPTIONS 1: good (Ben, Dec 25).** The speed between two countries stays; in solo a tap after the light has landed goes straight to the question. THE AMERICAS stay at 24.
- **STUDY, as settled (Ben, Dec 25):** solo only, the four continents (never THE WHOLE WORLD or THE FULL GAME); no clock; a missed one comes back about five places later; only the capital missed = only the capital comes back;
  near the end the gap shrinks to whatever is left; quit any time, nothing is lost; the map fills in.
- **ORDER** (replaces the one above): OPTIONS 2 (STUDY) · **MULTIPLAYER PASS 2 comes before THE 50 STATES** · OPTIONS 3 (THE 50 STATES) = the last pass.
- **OPTIONS 2 (STUDY): good (Ben, Dec 25).** The speed from one country to the next stays. The outline is explained once, at the first miss.
- **MULTIPLAYER 2 IS TWO PASSES (Ben, Dec 25).** 2A: small fixes, friends' picks, the scoreboard, the end's payoff. 2B (after Mon Dec 28, noon): levels, streak, going live in GAMES, and the daily gets the name fix and the payoff.
- **FRIENDS' PICKS** stand on the answer buttons, not on the map; only the five states use the map.
- **THE SCOREBOARD** is a plain list with the winner's name big; no globe scoreboard (replaces "the big-globe scoreboard").
- **LEVELS + STREAK (2B):** matches only, by the number of questions; solo and STUDY count for nothing.
- **ORDER** (replaces the one above): 2A · the daily goes live · 2B · OPTIONS 3 (THE 50 STATES) = the last pass.
- **MULTIPLAYER 2A: built, reviewed by the team (Ben, Dec 25).** EVERYTHING is built by the end of Sat Dec 26: 2B (this), then OPTIONS 3 (THE 50 STATES) = the last pass; 2B does not wait for Monday. If Saturday runs late, OPTIONS 3 moves to Monday after noon.
- **LEVELS + STREAK (Ben, Dec 25; replaces "by the number of questions"):** matches only, and every match pays the same as the other games' matches, short rounds too. Solo and STUDY count for nothing.
- **THE DAILY's NAME FIX** (names never on an offered country) comes on Monday after noon, with its own list made anew: not in 2B.
- **NO LEADERBOARD, ever.**
- **BORDERLINE's FACE ON THE SPEAKEASY ROOF BOARD (Ben, Dec 25):** BORDER with LINE under it, the O in BORDER is the globe, as big as the board allows. It comes in the same push as going live; the skyline sign stays the city chat's.
- **THE FIRST REAL MATCH (Ben, Dec 26): 7 or 8 people, each on their own phone, round one table: fun.** Four fixes in two passes: THE VIEW (this: more context round a country, the picked button) · THE ANSWER (change it in a match until everybody
  is in; a phone whose line dies says so and comes back).
- **The wider view and the name fix go into THE DAILY before its first day** (replaces "on Monday after noon").
- **The capital question goes out only a little:** it is memory, not looking.
- **On THE FIVE STATES the name of your wrong pick never lies on the asked state.**
- **ORDER** (replaces the one above): this (THE VIEW) · THE ANSWER · THE 50 STATES (the last pass).
- **THE ANSWER (Ben, Dec 26), what is left from the first real match:**
- **In a MATCH the answer can be changed until everybody is in.** Solo, STUDY and the daily keep "one tap is the answer"; on the five states LOCK IN stays final.
- **A phone whose line dies says so and comes back by itself.**
- **Solo's end and STUDY's finish get the same buttons at the bottom as every other game:** one big solid bar, the quiet link under it.
- **A match of two pays the one who stays as soon as the other gave one real answer,** as in the other games.
- **A host may no longer delete a running match's sealed answers** (a copy of OVERCLOCK's rule).
- **The question stays readable while you wait** (the waiting line gets a place of its own), and **a very thin country gets the ring too** (Gambia; the daily as well: drawing only).
- **ORDER** (replaces the one above): this (THE ANSWER) · THE 50 STATES (the last pass).
- **THE START VIEW GOES TO THE MIDDLE (Ben, Dec 26, after playing the wider view on his phone: small countries became specks, the ring was seen before the shape):** no country under 40 pt on its longer side or 16 pt on its shorter one. The size beats every number of km (replaces "at least 3,300 / 4,000 km" as the goal that beats the size).
- **PINCH AND DRAG THE GLOBE (Ben, Dec 26)** in every COUNTRY question: the daily, solo, STUDY, a match. Capitals, reveals and America stay as they are.
- At the answer the globe glides back to its start; the clocks don't change.
- BORDERLINE's page in PLAY shows no board (it has none), and its EARTH has solid green land.
- During "Last chance to change" the big number and its bar fade; the button's frame is the only clock.
- **ORDER** (replaces the one above): this (PINCH AND DRAG) · THE 50 STATES (the last pass).
- **THE 50 STATES (Ben, Dec 25 + 26):** name the lit state from four, then its capital from four; five states = 10 questions. No placing here; the daily and THE FULL GAME keep it.
- The light lands on the whole map, then the map moves in; for the small Northeast states the box opens by itself. Pinch and drag work here too.
- **ORDER** (replaces the one above): this (the round, solo and a match) · STUDY FOR THE 50 (the last pass) · Jan 11: the daily's points against real scores.
- **STUDY FOR THE 50 (Ben, Dec 26, late):** it is built now, not on Monday. After it one REVIEW (nothing is fixed in it), then one FIX + POLISH pass. All of it is live before Mon Dec 28, 4 am New York.
- **A tap right after a flick must count on the globe too,** the daily included (Ben, Dec 26).
- **THE REVIEW'S FIXES COME IN TWO PASSES (Ben, Dec 27).** The first one before his match that afternoon (docs/games/passes/borderline-fixes.md). The rest that evening, with the match's own notes: no. 8 and STUDY's points
  (nos. 16 to 19). Nos. 7 and 14, the names and heights on the daily's own map: after the daily's first day (Mon Dec 28). Nos. 9, 21, 22 and 23 are left as they are. (The numbers are the review's list: `Downloads\NEON\borderline-shots\REVIEW\LIST.md`.)
- **A MATCH OF TWO: the second player has 25 s on the five-states map** after the first has locked in (Ben, Dec 27; it was 15). With three and more it stays 10.
- **BORDERLINE: THE POLISH (Ben, Dec 27), part 2 of the review's fixes, the last pass:** nos. 7 and 14 come tonight too, not after the daily's first day (replaces the line above).
  Each is a commit of its own, and no. 7 falls out if it isn't green by 9 pm. With them: nos. 8, 16, 17, 18, 19 and the rest of no. 6.

## DAILIES: NOTHING CUT OFF + TWO END SCREENS (Ben, Dec 24) (two parts, each its own push; no change to rules, scoring, painted art or sounds; the pass log: docs/games/passes/dailies-ends.md)
- **A game is laid out only in the height the phone really shows.** A strip under it is acceptable; a cut control never is. Replaces "the console fills the screen to its bottom edge" of Dec 23
  (COAST CLEAR — THREE FIXES, above).
- **On a painted daily's end screen, SHARE and BACK TO THE DAILIES are parts of the machine**, in the same material as its play controls. No black box, no standard site buttons. COAST CLEAR and
  THE PASSWORD now; GLOW WORDS already does it and stays.

## JAYWALK NEW SOUNDS (the owner, Dec 24)
- **7 sounds are replaced by his ElevenLabs picks** (Downloads\NEON\jaywalk-audio\takes): hit ← hit__2.mp3 · horn ← horn__1.mp3 · train-bell ← train-bell__2.wav (the loop) · train-horn ← train-horn__3.mp3 ·
  train-pass ← train-pass__1.mp3 · h2h-siren ← h2h-siren__1.mp3 · leaf-crunch ← leaf-crunch__1.mp3.
- The other 12 JAYWALK sounds stay exactly as they are.
- Each new sound plays at the old one's loudness (the mix doesn't move).
- Going back = restore that one file + its old gain from git (both written in the notes: docs/games/jaywalk-notes.md).

## COAST CLEAR ANY TIME (Ben, Dec 26) (the daily's game, alone, any time, from the games list; built hidden, ON FOR EVERYONE since Dec 26: below; the pass log: docs/games/passes/coastclear-anytime.md)
- **Its own game beside the daily** (id `ccsolo`, shown as COAST CLEAR). The daily does not change.
- **The same 9 x 12 board, never smaller squares.** EASY 12 searchlights, NORMAL 18, EXPERT 24.
- **A personal best per level.** No leaderboard now; an EXPERT board may come later.
- **XP like every other solo game:** 15 a run, the first four solo runs a day across all games.
- **No daily points, no cards, no friends mode.**
- **Turning it on for everyone is a separate small pass**, after Ben has played it.

### THE LIGHTHOUSE + THE SWITCH-ON (Ben, Dec 26, after playing the hidden version on his iPhone: it plays well, the levels feel different, he does not like the icon)
- **COAST CLEAR any time wears the daily's green lighthouse, everywhere.**
- **It goes on for everyone.** No NEW tag: the game has been a daily for a while.
- **It is held right under the NEW games for 7 days,** then popularity decides.
- **Not on the roof board** (it would push JAYWALK off): REPLACED the same evening, below. **Its city sign comes later,** together with BORDERLINE's.

### THE ROOF SIGNS + THE NEW LIGHTHOUSE (Ben, Dec 26 evening; built Dec 26 to 27: docs/harbor/passes/roof-signs.md)
- **Three roof signs, all three picked:** COAST CLEAR (COAST deep orange over CLEAR gold, the O is the radar) · BOT BLITZ (BOT white over BLITZ blue, the O is the leader's helmet) · GLOW WORDS
  (GLOW in lime, WORDS dark on five pink pads).
- **COAST CLEAR goes on the roof now, without a NEW tag.** Its row has a day of its own for the roof (`board`); the games list never reads it.
- **The roof holds up to eight games.** HOLD'EM left on Dec 26 and does not come back. JAYWALK stays.
- **BOT BLITZ's sign waits:** nothing shows while the game is hidden, not on Ben's phone either. **GLOW WORDS' sign waits** until it is a game of its own, not only a daily.
- **The skyline's tube signs** (BORDERLINE + COAST CLEAR) are not part of this and stay open.
- **COAST CLEAR's new lighthouse: "Big beam"**, everywhere the icon shows, one drawing for the daily and the game, the same greens; the gaps between its parts stay open at every size.

## GLOW WORDS ANY TIME (Ben, Dec 27, overnight) (the daily's game, any time: solo + friends; the pass log: docs/games/passes/glow-anytime.md)
- **A game of its own beside the daily** (id `glowany`, shown as GLOW WORDS). Never the daily's id, its server path, its secret or its boards. The daily does not change. No new art.
- **SOLO:** one mode, 80 seconds, a fresh board each time. No leaderboard. A personal best (points, then words). XP like every solo game; fewer than 3 good words = TOO SHORT TO COUNT.
  A held run is paid but sets no best; no /admin list for it. PLAY AGAIN and BACK TO THE CITY, no SHARE. No pause: a refresh comes back into the same run. The end names at most three
  everyday words of 5 or more letters you missed. Nothing of the daily's wording (TODAY, the date, ONE RUN, ADMITTED, DAILY BEST, BACK TO THE DAILIES).
- **FRIENDS, 2 to 8, each on their own phone:** three rounds of 80 seconds, a new board each, the same board for everybody at the same moment. The daily's points; two players who find the
  same word BOTH score; the three rounds are added up. A tie: more words, then the longest word, then a shared place. About 5 minutes.
- **During a round** you see your own score and words only. **Between rounds:** TIME, then a dark card with the old order that slides into the new one, and the BEST WORD with who found it.
  Points once shown never change: words that arrive later don't count in the match.
- **The end** is the console's podium, told from last place to first. A tap on a player shows his words. REMATCH in place with new boards.
- **THE SERVER makes and judges everything.** No future board ever stands where a phone can read it. The whole game works without a rules change.
- **LIVE FOR EVERYONE, no NEW tag.** Held for 7 streak days in PLAY: BORDERLINE (NEW), GLOW WORDS, COAST CLEAR, then popularity. **On the roof** with the sign drawn on Dec 26 (seven signs,
  JAYWALK stays). Its neon sign on the skyline comes later, with COAST CLEAR's and BORDERLINE's.
- **THE FRIENDS' SQUARES** above the machine: a square pops when its player finds a word; no numbers, never a word. No pad, no gap and no part of the machine moves. They need a rules change
  that Ben publishes in the morning; without it they simply don't show.
- **Three cloud runs** are allowed for this pass.

## GLOW WORDS: THE LAST FIXES (Ben, Dec 27) (the pass log: docs/games/passes/glow-last-fixes.md)
- **The end of a match shows the players' slim cards** (Ben's standing rule: slim cards wherever a player list shows), in the end board's layout: place, card 46 to 60 pt high, points with the words small under
  them; medals for 1 to 3; no line under a card. The winner is still shown last, a tap on a card opens the words he found, LEFT, REMATCH and ROOM stay. The winner's name is bigger. Eight players stand at
  402 × 874 without scrolling; where they don't fit only the list scrolls.
- **A friend's square, when he finds a word:** it grows to 1.2 times, above its neighbours, fills with HIS OWN colour (dark or white letters, whichever reads), then is dark again: half a second, every word.
  Reduced motion: the colour without the growing. No number, no word.
- **BEST WORD** says "CONSTANTINAA AND 2 MORE", never "+2" (it read as points).
- **Between rounds one quiet line** at the card's foot: "NEXT ROUND IN 6", at 0 GET READY; it never counts up. Not after the last round.
- **PLAY AGAIN on a weak line** asks for its board again for up to 6 s before it gives up.
- **An overdue round:** a phone that got an answer from the database waits 4 s before it asks again.
- No change to rules, scoring, points or the daily.

## SIDEWAYS U1: SNOW SOONER, FAIR GEMS, SO CLOSE (Ben, Dec 26 to 27)
- The weather comes sooner: NEON FOG from road corner 16, SNOW from 34, THE STORM from 64, THE TUNNEL CITY from 153 (were 44, 97, 153, 213). END OF THE LINE is earned at the new tunnel.
- A gold gem counts when any part of your car touches it. Rule set v15. THE SAME BOARD, no reset, every old score stays.
- The gem is lemon gold with a dark outline and floats lower, so it is where it looks.
- The end card gets one SO CLOSE line. A best streak becomes a record of your own.
- WHAT'S NEW is short this time. The big one comes with the last pass of the upgrade.
- The ten passes: Downloads\grok\sideways\look-pass\SIDEWAYS-ROADMAP.md. Never two SIDEWAYS passes at once.

## THE PASSWORD — THE JAPANESE MORNING (Ben, Dec 27) (two runs; RUN A = the scenes, the board, the writing, the calm moments, the one-shot sounds)
- **"Absolutely premium, top tier, the most visually impressive, chilled out." "Make it unique, its own style."** Only the DAY look changes; NIGHT (the doors, the peephole, the vault wheel, its sounds)
  stays pixel for pixel. The rules, the server, the scores, the words, the tickets, the boards and the share line are unchanged.
- **THE LOOK TARGET** = screen-1-garden.png + screen-2-shrine.png in Downloads\grok\password\scenes\japan-target.zip. The art is never repainted.
- **Word one = THE GARDEN, word two = THE SHRINE.** One lacquer board drawn by the game, the same place for both words; the name plate 合言葉 · THE PASSWORD; a lacquer key tray over the whole foot of the
  screen with one gold line and faint gold waves. The keyboard natural, never squeezed, never smaller than now; the guess squares the same size as now.
- **THE WRITING on the shrine's posts:** left = the run's own day in the Japanese calendar (Dec 28, 2026 = 令和八年十二月二十八日), right = 奉納　今日の合言葉.
- **CALM:** no peephole, no slam, no vault by day. The scene fades up, then the board. A solved word = a warm cream wash (#FFF3D6, never pure white). Locked out = the scene dims (#1C2A3A, 28 %).
- **THE SOUNDS by day, only his picks:** the gate (word one), the bell (word two), the koto (the win); locked out = the bell alone, clearly quieter. Taps, flips and hits stay as they are.
- **THE LAST RUN (Ben, Dec 27, 10:14 pm):** the flights through the gates (word one: toward the garden's gate; word two: through the big gate, down the row), then the light. **The background sound: he heard it and
  said yes** (brook for word one, drops for word two, the birds through both, never a plain loop). Two koi in the garden's pond, one soft ring for a green letter. One maple leaf now and then in both scenes; it may
  drift across the writing on the post, but never stops on it. The keys as wide as on his screens, like a normal iPhone keyboard. WELCOME IN / LOCKED OUT in the name plate's gold lettering, the solved words cream. The
  day share card = the real garden behind a lacquer panel. No fish where there is no water to show (Safari with its bars).
- **THE EARLY DAY (Ben, Dec 27, 11 pm):** "people play THE PASSWORD early in the morning, when it is still dark": by AUTO its run is DAY from 4:00 am on the phone's clock until the real sunset. A saved DAY or NIGHT
  wins. TODAY, the city and every other game keep the real sun.
- **GLOW WORDS ANY TIME (Ben's iPhone, Dec 27):** the strip under a short page takes the dark end screen's colour, not the machine's brown. The page is never stretched to the screen's foot.
## SIDEWAYS U2: THE NEW CARS, COMIC BEAMS, THE 3D GEM, ONE STARRY NIGHT (Ben, Dec 26 to 27)
- The player's car is the new pink 80s wedge (Meshy model E, repainted): black panel lines, a slatted grey engine cover, a separate wing, a full-width red tail light. The cop is the new black and white one with a pale edge day and night.
- The player's headlights at night are comic-book beams: crisp sides, soft only at the far end, cream white, pointing where the nose points. The foggy smear goes. Traffic, the cop and headlights by day in bad weather follow in pass 3.
- The gem is cut in big sides with real light and dark, and is seen to turn.
- Night becomes a dreamlike Starry Night all the time, alive for 2 seconds at NUCLEAR. This pass shows ONE such sky on a test link only; Ben decides on his phone.
- "FROM YOUR BEST" stays ahead of the weather line on the end card (Ben's team, 4 to 1).
- (Add-on, 10:40 pm) The glow on the road under the player's car at night takes the car's own paint colour, never the road's neon: half as bright, one third smaller, a soft edge. Rivals and traffic stay as they are.

## SIDEWAYS U3: LIGHTS, DRIFT RIBBONS, TRAFFIC, SMOKE, ROAD COLOURS (Ben, Dec 27 to 28)
- Every beam starts at its lamp, also in a slide. The cop and every traffic car have two beams, one a lamp.
- Drift ribbons replace the light trails and the grey tyre marks.
- Traffic gets the player's drawing style with today's models. No pink, yellow or orange paint: those are the player, the gem and the blinkers.
- The road's colour pairs are picked per weather zone, for day and for night, so the same road can wear other colours by day than by night.
- The faded score is 65 % everywhere (Ben, Dec 28). The Starry Night is a YES for every night sky, in pass 8, deeper and brighter at NUCLEAR, without the violet veil.
- The new crash comes with the flames, in pass 5.

## SIDEWAYS U4: THE SOUNDS (Ben, Dec 27 to 28)
- 32 new sounds from ElevenLabs, picked by Ben one by one. Five of the old ones stay: the drift screech, the grip chirp, the corner note, PERFECT's shimmer, the new-record sound.
- The engine has two voices, on and off the gas, driven by the slides: it drops when a slide starts and pulls hard out of the corner. The car's real speed does not change.
- The PERFECT blast is the signature: always, and at full size. Everything around it is quieter, so that it stays special.
- The announcer (male, voice B): NUCLEAR, TUNNEL CITY, BUSTED, NEW RECORD.
- The sound files may weigh 760 KB, the first drive waits for no more than 560.
- A braking semi has two big brake lights and a bar, no longer a red wall (Ben, Dec 28).

## SIDEWAYS U5: FLAMES, THE NEW ENGINE, NUCLEAR, THE CRASH (Ben, Dec 28)
- The engine revs with every corner (Ben's pick by ear, clip 2): it drops as a slide starts, climbs through it, takes a short breath at the release and pulls. One engine sound, the off-gas loop and the surge are gone.
- Flames are flat comic jets that touch the car, two colours, a white core and an edge. HOT orange, ON FIRE gold, NUCLEAR blue and violet. They follow the engine and grow again at a streak of 20 and 30.
- A PERFECT, a near miss and a clean jump shoot the jets out for a moment.
- No smoke in a slide any more: the drift ribbons are the slide. Smoke stays at a landing, a lost streak and the crash.
- Fewer pops and chirps, the music about 2 dB louder, NEW RECORD stays silent in the daily.

## SIDEWAYS U6: THE OLD ENGINE BACK, REAL FIRE, DEPTH (Ben, Dec 28)
- The engine is the one from before U4 again (engine-loop), a little deeper, moving softly with the corners, much quieter than U5's. The ElevenLabs engine is out. Every other new sound stays.
- The flames look like real fire: moving, glowing, no drawn outline. Same colours, sizes, bursts and rules as U5.
- The player's car, the cop, the traffic and the gems get real light and shadow, so that they no longer look pasted on.
- The day sky (Sunset 1) moves to pass 7. Eleven passes in all.

## SIDEWAYS U7: THE SUNSET, NUCLEAR EVERY TIME (Ben, Dec 28)
- By day a run is ONE sunset: a big gold sun that sinks as you clear corners, then coral, peach fog, a pink and violet dusk with snow, a dark storm with a red strip on the horizon. Teal water. The day towers and the clouds under the road go. Night stays as it is.
- The announcer says NUCLEAR every time it is reached, and the sky goes dark for its beat every time. No shout at the start of a run.
- The engine stays exactly as U6 left it. New takes (UNSTOPPABLE, an 80s supercar engine) are made for Ben to pick from and go into the pass after this one.
- Sunset 1 and 2 are one pass now. Left: Starry Night, Tunnel City, final fixes.

## SIDEWAYS U8: STARRY NIGHT (Ben, Dec 28 to 29)
- Every night sky before the tunnel is a painted Starry Night. It stands still while you drive and comes alive for about two seconds each time NUCLEAR is reached. By day the sunset melts into its own painted version for the same two seconds and back.
- The car shadows at night get stronger again.
- The engine stays exactly as it is. The three 80s engines are not used.
- The announcer says UNSTOPPABLE at a streak of 20. IMPOSSIBLE is not used.
- Decided by the team for Ben: the lighter road by day stays, NUCLEAR's voice stays every time, no rev at the start, the music, the gem's sides, GEAR UP's flames and the flames at a streak of 30 stay, NEW RECORD stays silent in the daily.
- Left: Tunnel City, final fixes.

## SIDEWAYS U9: IMPOSSIBLE, THE WORDS, REAL SNOW (Ben, Dec 29)
- IMPOSSIBLE at a streak of 30 IS used (this corrects U8's note). UNSTOPPABLE and IMPOSSIBLE also stand on the screen as words, and the sky comes alive for both.
- Snow looks like snow by day and by night; headlights by day a little stronger in bad weather; calmer towers at night.
- The engine sound stays as it is for good.
- NEXT and last big pass: TUNNEL CITY. The tunnel becomes a dense neon city, the same by day and by night, and starts at road corner 130. It gets a whole pass of its own so that it is not rushed. WHAT'S NEW for the whole upgrade ships with it. After that only real bugs.

## SIDEWAYS U10: TUNNEL CITY, THE LAST BIG PASS (Ben, Dec 29)
- The tunnel becomes TUNNEL CITY: dense dark towers with lit windows on both sides, neon rings overhead, the same city by day and by night, new colours at every GEAR UP.
- It starts at corner 120 (stage 13 on screen, 119 corners driven) instead of 153. Look only, the rules do not change.
- END OF THE LINE moves with it. Nobody is grandfathered in: old runs are never judged again. Who has the card keeps it.
- U9's questions: headlights by day stay, the night snow gets 15 % darker, the pillars in the snow stay.
- WHAT'S NEW tells of the whole upgrade. After this pass SIDEWAYS is finished: only real bugs.

## THE PASSWORD — NORDHOUSE (Ben, Dec 30: "Perfect"; two runs: A = the scenes, still, and the plumbing, OFF; B = they move, and it goes live)
- Nordhouse is a second DAY look: word one THE BEACH, word two THE BONFIRE. The night look and the Japanese morning do not change by a pixel or a byte.
- Between the words a plain DISSOLVE: no zoom, no flash of light. The Japanese look keeps its flights.
- Instead of the big name plate a slim carved trail sign right on top of the board, no arrow.
- Quiet waves. The campfire as in the package, no noise added.
- Tiles, keys, marks: same sizes, same places.
- (Dec 31, run B) The two day looks take turns, a day each. The first day = the next 4 am New York at least 2 h after the first tagged push: JANUARY 1, 2027. Set once.
- (Dec 31) The waves: the recording he liked, 15 % slower; on screen one about every 8 s. The owl: his first ElevenLabs owl. Word one: a soft two-note station chime; the win + LOCKED OUT: chimes of the same bell. No guitar any more.
- (Dec 31) LOCKED OUT at the beach: the painted light on the water may stay, only the moving glitter fades out with the sun. The bonfire's tag up to 4 pt right of the middle: fine.
- (Dec 31) Nothing else added: no sparks round the board, no extra birds, no lens flare, no music.

## THE ALIEN RUNNER (Ben, Dec 31; no name yet, the folder label is never shown on screen)
- A 3-lane endless runner, one thumb, swipes only, no buttons during a run. One trip: the moon on foot > his UFO (space junk, through a space station, re-entry) > crash landing > farm country at night > New York > Times Square > beamed back to the moon, faster.
- About 3:16 for the first trip: moon 40 s, flight 40, crash 3, farm 40, New York 40, Times Square 30, beam 3. Every stage changes halfway.
- Four rules only: JUMP, DUCK, CHANGE LANE, BOUNCE (cows). Every prop has exactly one rule.
- Three shields, a hit costs one. One back at the crash landing, one at Times Square, never more than three.
- Score = meters + 10 per fuel cell. The best cells are in the risky lanes.
- The mugger steals fuel cells, never a shield. Catch him and you get them back plus a bonus.
- The daily: same track for everybody, three tries, the best counts. Solo: endless, a new track every run. Party ghosts later.
- Look: animated-film shapes with comic-book light. The alien is all lime green, a classic alien, no clothes, no antennae, no gun. The UFO is silver with green lights. No orange on either.
- Props Ben approved. Moon: rocks, gold lander, sweeping radar dish, astronaut who hops lanes, moon buggy, crystals. Flight: broken satellite, burning rocks, space station. Farm: cows, wood fence, rolling round hay bales, combine harvester, crop duster, barn you run through, corn. New York: taxis, barricades, double-decker bus, wrecking ball, mugger (black hoodie, face covered, backpack), delivery drone with a crate. Times Square: screens showing you live and your friends' scores, a crowd, red steps with a cow, the beam.
- Never: puns, joke signs, made-up ads, wacky text, a hot dog cart, a parade balloon, riding the cow. Ben approves every prop himself: add none.
- Benchmark: BOT BLITZ, at least that good. Fun is proven in gray blocks BEFORE any art. If it isn't fun after one round of fixes, it stops.

## THE ALIEN RUNNER: AFTER THE GRAY TEST (Ben, Dec 31)
- Ben played it: it's fun, it goes on. Order: R2 the risk (gray), R3 the alien and the moon, then the flight, the farm, New York, Times Square, sound and tuning, the site.
- The alien: Grok's round 4, one lime green from head to toe, no clothes. Its olive tint and small hands are corrected in code.
- BIG CELLS: worth 5 fuel cells, only where you jump or duck for them. Playing bold has to beat playing safe.
- With the real look, color no longer tells you the move. SHAPE does, plus one white edge: on TOP = jump over it, UNDERNEATH = duck under it, no white edge = go around it. Fuel cells are cyan.
- No orange on the alien or the ship. Lime belongs to him and his ship only.
- In the real New York the taxis come AT you. In R1 they face you and creep away.
- Speeds, gaps, jumps and lane time stay as they are until Ben's run data says otherwise.

## THE ALIEN RUNNER: THE REAL LOOK STARTS (Ben, Dec 31)
- After R2 Ben's word on difficulty: a little too easy, but he tunes speed and obstacles later, when the stages look real.
- 3D models ready: the alien (alien-animated-2.glb), his UFO, the cow, the astronaut, the crop duster, the bus.
- The look: animated-film shapes in comic-book light. Three light steps, colored shadows, dark outlines, soft glow. One world, never models from five places.
- The Earth is a real turning globe made from NASA's Blue Marble maps, graded to our look. Credit: NASA Earth Observatory.
- The moon has two halves: wild craters, then the moon base. Its crystals are glowing PURPLE (Ben asked for it: too much purple was only a BOT BLITZ problem).
- The wrecking ball will swing in low on its chain in the real New York, always touching the road, so it never reads as something to duck.

- JAYWALK DAY SMOOTH (the owner, Dec 31): on AUTO, night runs really smooth; every day look feels slightly off, worst on New Year's Eve. A code review found no single bug: day draws much more (the fog bank's ~126 big see-through billboards, fine ground grain that shimmers on far lanes, and a filtered sky band with fireworks + snow animating under its CSS filter / blend), plus one real bug in both looks: the movers and the camera run on different clocks. The fix keeps the day look the same at phone size; every part has an old/new switch for the owner's phone A/B.

## THE ALIEN RUNNER: THE FLIGHT, NO MUGGER, NO PLACEHOLDER SOUNDS (Ben, Dec 31)
- THE MUGGER IS OUT: no thief, no chase, nothing steals fuel cells. This replaces every earlier line about him. His model is not used.
- The tones made in code are out. The game stays silent until its real sounds, made with ElevenLabs, come in their own pass.
- The flight is the next real stage, then the farm, New York, Times Square, sound and tuning, the site.
- The flight has three looks: open space with broken satellites, straight through the space station, re-entry with a force field round the ship.
- Purple is welcome in this game. No orange anywhere, fire included: fire is pale gold, hot pink and crimson.

## THE ALIEN RUNNER: THE FARM (Ben, Dec 31)
- Ben played R4 on his iPhone: it was good. The new slide stays as it is.
- The farm is next: a moonlit night, open pasture first, then a road through tall corn, out through the barn into New York.
- Props: wood fence, cows, rolling hay bales, combine, crop duster, barn, corn. Background scenery: farmhouse, silo, trees, power poles.
- After this: New York, Times Square, sound and tuning, the site.

## SIDEWAYS U11: NUCLEAR, THE REAL MOMENT + THE LAST FIXES (Ben, Dec 31)
- Ben played the daily, got NUCLEAR and noticed neither the sky nor the dimming. Causes: about 70 % of all NUCLEARs fall in the fog, where the sky is veiled; by day the fog's painted sky is not loaded on a first run; the dark beat never touches the road, the swirl plays only in the top strip.
- NEW: the event is on the car and the road. Dark beat, a wall of light up the road, the whole world NUCLEAR for 4.5 s, the same by day and by night, in every zone. Approved from a clip.
- U10's open questions: the surge, the still skyline, the zone's name over the ring and "FROM THE TUNNEL" all stay as they are.
- After this pass SIDEWAYS is finished: only real bugs.

## THE ALIEN RUNNER: HARDER + THE FIXES (Ben, Dec 31)
- Ben after R5: "pretty easy overall", it needs to be harder or have more obstacles. Measured: the gaps in time are the cause, not the speed.
- Astronauts wear WHITE suits with an American flag, red stripes and a gold visor. No NASA name or logo. White is no longer reserved for the edges; only the flat, straight, pure white bar means jump or duck.
- Nothing that looks like a mistake: no floating bar over round things, no flat rectangles as light.
- The combine and the meteors get real models in a later pass. The sounds too.
- The grass between the lanes stays.

## THE ALIEN RUNNER: SOUND + THE NEW MODELS (Ben, Jan 1)
- R6 is good enough, the game goes on. Three shields at the start and the shield at the crash stay.
- Ben picked all 38 sounds himself (ElevenLabs). No music of its own for now.
- The combine and the meteors are Grok/Meshy models now.
- The force field is electric blue with a white edge, no longer green. Lime is only him, his ship and its light.
- White means jump or duck only where it is painted on the thing itself. No floating bars.
- The crop duster's propeller is red and white, turning, no see-through disc (an add-on, the same night). The wing's white edge still says duck first.
- Next: the real New York, then Times Square, then the site (daily, leaderboard).

## THE ALIEN RUNNER: THE REAL NEW YORK (Ben, Jan 1)
- Ben played R7 on his iPhone: everything sounds and looks good.
- Taxis and the bus come AT him, about 30 % faster than the road.
- New York builds from start to end. Times Square is the hardest stage, not New York.
- Halfway the wide avenue (taxis, barricades) becomes a narrow, tall street (bus, wrecking ball, delivery drone).
- Scenery only, never obstacles: street lamps, fire escapes, rooftop water towers, sidewalk steam, bare trees, the crane that holds the ball.
- No mugger, no signs, no lettering. Next: Times Square, then the site (daily, leaderboard).

## BREACH: THE LOAD FIX (Ben, Jan 1 2027) (one small job; rules, look, sound, difficulty and the daily's server untouched; the pass log: docs/games/passes/breach-loadfix.md)
- **THE LOAD NEVER WAITS FOREVER:** BREACH's picture load (js/games/breach/lab.js "THE LOAD": the lab AND the daily, which mounts createBreach from
  lab.js) always ends in READY or in the "Can't load the picture…" line. A decode that never settles, or a frame wait on a page that isn't painting,
  can no longer hold "Powering up…" for ever. A slow DOWNLOAD is still waited for (a slow line is not a failure). The warm-up is never skipped.
- **A STUCK LOAD NAMES ITS STEP:** the stage's `data-load-step`, the test's failure text, and (the daily only) one /admin row. The lab still tells
  the server nothing.

## THE ALIEN RUNNER: TIMES SQUARE + THE NEW DRONE (Ben, Jan 1)
- Ben played R8 on his iPhone: everything feels right except the drone. "Way boxy", you can't tell what it is or that you have to duck. New: wide, flat, hot pink, no crate.
- One giant screen above the steps shows him live from the front, his score and his best. Angled side screens show him too, or moving color. No ads, no words but BEST. Friends' scores come with the site.
- A crowd of dark shapes behind the curb, arms up as he passes, no faces.
- The traffic stops, all screens cut to him, red steps, the beam takes him AND the cow to his ship, then the moon, faster.
- 500 points for every finished trip.
- Next: a name, then the site (daily, leaderboard, friends' scores).

## PINBALL (Ben, Jan 1 2027; no name yet, the folder label is never shown on screen)
- A UFO pinball table, iPhone upright, single player. A standard game: 3 balls one after the other, highest score, play again as often as you like. The daily later = one game, one try.
- FREE THE ALIEN: a captured ship held by three clamps. Left ramp, right ramp and all targets down each fire a laser that cuts one clamp. Then the beam takes the ball, two balls come back, jackpots, he escapes. None of that is in P1.
- World: a secret 1980s desert air base. Look: lit 3D, spectacular, packed like a real top machine. Downloads\grok\pinball\table-v3.png is the look, never the layout.
- Fixed camera, the whole table on screen. Two flippers. No tilt or nudge.
- Fun is proven in gray blocks BEFORE any art. If it isn't fun after one round of fixes, it stops.
- Ben picked all 51 sounds (ElevenLabs, his paid plan).

## PINBALL: AFTER THE GRAY TABLE (Ben, Jan 1 2027)
- Ben played P1 on his iPhone: decent, but the bouncing is crazy, way too sensitive, it keeps bouncing forever off things. The game goes on.
- Two bounce settings on the start screen so he can choose on his phone: CALM (the normal one) and CALMEST.
- FREE THE ALIEN: needed shots are lit by white arrows. Left ramp, right ramp, all three targets: each fires a laser that cuts one clamp. Then the beam, two balls, three jackpots, the super jackpot, he escapes, the next ship comes.
- Clamps, targets and the open beam carry over to the next ball.
- The announcer is in the lab with an ON / OFF switch; whether he stays is Ben's call.

## PINBALL: THE LOOK (Ben, Jan 2 2027)
- Lit 3D, not cel-shaded: steel, glass, lamps, packed like a top real machine. Spectacular: lasers, sparks, tractor beam.
- The world: a secret 1980s desert air base at night, seen from the sky. The runways are the shots, their lamps are the aiming lights.
- White = shoot here. Cyan = the beam, jackpots. Green = the ship, the alien, his laser. Yellow = the clamps (and dim hazard paint). Red = bumpers, targets. The rest teal night, dark asphalt, cool steel. No orange, purple, pink or brown.
- The ball is always the brightest moving thing.
- Ben has not judged P2 yet: bounce, announcer and difficulty stay as they are, with their switches.

## PINBALL: CALMER FLIPPERS, KINDER SIDES, MY GAMES REPLAYED (Ben, Jan 2 2027)
- Ben: the ball comes off the flippers really fast, and he loses too many balls down the sides. Both get adjusted.
- He wants his own games analyzed: every game's flips are saved on his phone and can be copied out.
- The ball save stays at 20 s.
