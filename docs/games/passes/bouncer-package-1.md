# THE BOUNCER — THE PACKAGE, PART 1: SOUND, MUSIC, THE STREAK, SWIPE (Dec 14 – 15 2026 — the door gets its feel: every call sounds, the music opens through the club door with the streak, the rope glows hotter, a guest can be swiped, the troublemaker stays until GOT HIM, a rule keeps its kind before guest 40; the props the owner could not see are re-rendered)

The owner played B2a-FIX 2: "better than before, still kind of buggy … I like the way this game looks. I just don't know if it'll be
fun." He can not judge fun in silence with guests who don't react. THE PACKAGE gives him the whole feel; PART 1 is everything but the
guest reactions (PART 2, the next pass). His notes: the gold wristband / tickets are hard to see; the troublemaker disappears too quick
at the start; "the hand goes through the skateboard — it doesn't show it at all". An engine change: `LOG_V` 5. The game's doc:
`docs/bouncer.md` ("THE STANDING RULES OF THE PACKAGE, PART 1" · "THE SOUND"). The owner's decisions: `docs/games/plan.md` "THE
BOUNCER — THE PACKAGE, PART 1".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched.

## OPEN FOR BEN
1. **LISTEN TO IT — nobody has heard this mix.** The build machine has no speakers (nor had the delivery's): every level is measured,
   never heard. Play `/bouncer-lab` on your iPhone with the sound on, or watch `Downloads\NEON\bouncer-shots\package-1\
   run-with-sound.mp4` (68 s: a rookie bot on a wristband night in a downpour — the streak climbs to ×4 by 47 s, a strike at 49 s
   knocks the music shut). Tell me what is too loud / too quiet / wrong: the one table is `sound.js#MIX`.
2. **THE STREAK STINGS ARE THE BACKUPS** ("Level Up 01 / 02 / 03", CC BY 4.0 — credited on the site): the three PICKs are an 808 kick
   that loses 17 dB on a phone's speaker — on your iPhone THE STREAK YOU FEEL would have been silent. On headphones the PICKs hit
   harder. Keep the backups, or layer the two?
3. **THE CLUB's BASS LOOP sits far under the music** (it is the club's sound only while the music is off or not in yet): the loop and
   "Space City" are two beats at two tempos — together they were mud on paper. Say if you want it louder under the music.
4. **THE FOOTSTEPS are converted but not wired** (PART 2's walk): a 6 s recording under a 0.35 s walk, hundreds of times a night,
   never heard by anyone — I did not want to guess that one. The VIP's cheer IS wired (a VIP let in).
5. **THE SKATEBOARD's GRIP is the hand each guest has:** Snow, Rex and Jay close a fist round the board's edge; Victoria's + Ellie's
   small fists sit over the edge; Rain's hand is open and droops (her fingers
   do not follow their bones — a rig job), so her board's edge sits 5 cm inside her hand, in front of her arm: her fingers + half her palm over the deck's edge. A proper
   finger pose for Rain / a closed-fist pose for Phil is PART 2's Blender work if you want it.
6. **THE ROPE's SCALE IS A FLAME's** — cyan · yellow · hot pink · white-hot, each TWICE the last one's size. The review drove it
   there: violet at ×2 "sinks into the purple street", and a level that only changes colour "does not read as hotter". Yours to
   overrule (`view.js#GLOW_CORE` · `GLOW_W` · `GLOW_HW`).
7. **Still not measured on an iPhone:** the pack decodes to ≈ 197 MB (HANDS NIGHT 241 · JACKET NIGHT 243) + ≈ 45 MB of decoded sound.
   The memory fix is B2b's now (your Step 0).

## THE LINKS
- https://neonspeakeasy.com/bouncer-lab — the lab (sound on: the corner button, top right)
- https://neonspeakeasy.com/bouncer-lab?family=hands — HANDS NIGHT: the skateboard held by its edge
- https://neonspeakeasy.com/bouncer-lab?family=wrist — WRISTBAND NIGHT: the bands on the wrist, the gold VIP band, the tickets
- Everything a reviewer / you can look at (never the repo): `Downloads\NEON\bouncer-shots\package-1\` — `run-with-sound.mp4` (+ its
  `.txt`), `loudness-table.md`, `bots-table.md`, `feel-r1\` · `feel-r2\` … (the review's 30 live shots a round), `contact\` (the
  changed props, every body), `wristband\` (the leave, frame by frame: before + after), `verdicts\`.

## WHAT WAS BUILT
- **Step 0:** the decisions → `docs/games/plan.md` (0eb3c8e9).
- **GROUP 1 — THE SOUND + THE MUSIC** (13dd7637):
  - **The files:** `scripts/build-bouncer-sounds.py` — the WAV masters (OFF git) → AAC .m4a: 18 one-shots (mono, trimmed, the decoded
    peak −1 … −3 dBFS) + 4 beds + the music (stereo, levelled to round 3's LUFS list, saved PADDED: the player loops a window of the
    loop's own length — seamless whatever a decoder does with AAC's priming). 2.3 MB in all; the calls' 13 sounds 123 KB.
  - **The player is the site's:** `sfx.js` on `audio/engine.js` — its one AudioContext, its SFX + MUSIC buses, its unlock at the first
    touch, THE SOUND TABLE's one mute (NOTHING RUNS), the loops ONE BED. No second audio system.
  - **The cues are pure:** `sound.js#cueTick` reads the engine's own events — each sound asked exactly once at its event's tick.
    THE SOUND MAP: `docs/bouncer.md` "THE SOUND".
  - **THE MUSIC THROUGH THE CLUB DOOR:** two low-pass stages + a level a streak level (900 Hz → 1.7 kHz → 3.6 kHz → open), each 4 dB
    over the last ON A PHONE's SPEAKER, the gains found by the build from the song itself; a strike knocks it shut in 0.09 s.
  - **The lab:** the three-way sound button top right, a SOUND line in the panel, the page's guard against `/api/` (the shared engine
    counts a leave site-wide): still ZERO SERVER CALLS; the module graph thirteen → twenty.
- **GROUP 2 — THE STREAK YOU FEEL + SWIPE + THE TROUBLEMAKER + THE KIND RULE** (54e97c36):
  - **The rope's glow** a level a multiplier (another colour AND wider; a flare as a level is reached; it dies down on a strike), the
    HUD's ×n in the same colour.
  - **SWIPE** (pointer events): RIGHT = LET IN · LEFT = TURN AWAY; the guest follows + leans; past a quarter of the width the call
    commits, a flick commits at the lift, anything else snaps back; a tap still calls (at its lift); one gesture = at most one call;
    a gesture begun in a beat / a pause is dead.
  - **THE TROUBLEMAKER'S CARD** until GOT HIM (the button after 1.5 s; no tick runs under it: `TUNE.intro` 120 → 1); his picture on
    the miss card when he is let in.
  - **THE SAME KIND OF RULE before guest 40** (`night.js#kindOf`): ONLY → ONLY, NO → NO; on a NO night the layers arrive a sign
    later. `LOG_V` 5.
  - **THE FLOATING WRISTBAND** (found frame by frame): a guest who shows a raised arm leaves on their STANDING frame — the exit frames
    turned the body and the band rode its bone off the wrist.
- **GROUP 3 — THE FIXES** (Blender on the beelink; the pack re-committed once):
  - **THE SKATEBOARD IS HELD BY ITS EDGE:** the board stands a hand OUT — its inner long edge through the fist (1.2 cm inside the
    hand's own skin; 4.5 – 5 cm for Ellie's + Victoria's small closed fists, Victoria's board 3 cm nearer us: her wrist behind it) — the deck whole. B2a-FIX 1 stood the deck's MIDDLE
    behind the fist. Rain's open hand can not close on an edge: her board's edge sits 5 cm inside her hand, IN FRONT of her arm (`cheek`: a
    finger clear of her cheek, over the rim of her ear).
  - **THE GOLD VIP BAND:** lit like the colour bands and graded to a bright neon gold (an orange-gold, hue ≈ 39 — never the yellow
    band's lemon), a halo of its colour, a 6.6 cm white-hot star inside a dark outline (was 4.6 cm on a dark, matt, unlit amber).
  - **THE TICKET:** a saturated neon-orange card, dark print, a white-hot rim all round + a dark outline outside it, a halo of its
    colour (was a pale peach card that sank into skin and white shirts).
  - **THE AUTOMATIC CHECK:** 131 body × prop pairs, 0 wrong. The contact sheet of the changed props: THE REVIEW, below.
- **GROUP 4 — THE CHECK:** the fresh-eyes reviewer (below) · the sound's proofs (the event log, the loudness table, the capture with
  sound) · the bots · THE PER-GAME BUDGET's sound lines (the whole game 8.98 MB on the wire of the owner's 12:
  the pack 6.69 MB + the sound 2.29 MB).

## THE LOUDNESS TABLE (`scripts/build-bouncer-sounds.py --table …`; every number measured on the DECODED .m4a)
The whole table: `Downloads\NEON\bouncer-shots\package-1\loudness-table.md`. The lines it holds:

| what | the line | measured |
| --- | --- | --- |
| one-shots' peak | −1 … −3 dBFS | −1.6 … −2.2 dBFS (18 of 18) |
| rain · club bass · crowd · neon hum · the music | −20 · −22 · −24 · −26 · −16 LUFS | −20.1 · −22.0 · −23.9 · −26.0 · −16.0 |
| a sound that IS an event, on a phone's speaker | loses ≤ 6 dB | right 0.0 · wrong 1.6 · the streak stings 0.0 – 0.3 · unclip 2.7 · rehook 2.3 · tick 0.2 · sting 1.1 · time-up 0.2 dB |
| the music's door, on a phone | each level ≥ 3 dB over the last | ×1 −36.6 · ×2 −32.6 · ×3 −28.6 · ×4 −24.6 dB |

**THE CAPTURE WITH SOUND** (`run-with-sound.mp4`, 68 s, `/bouncer-lab?seed=88&bot=rookie`): −20.4 LUFS integrated, peak −4.5 dBFS,
its loudness ranges 6 LU; 3-second windows: ≈ −26 dB at ×1 / ×2, −24.5 at ×3, −21 at ×4, −31 right after the strike. Every sound the
night asked for is in it (79 started, none missed). The FIRST capture is what found the mix's real fault: a DOWNPOUR's rain sat over
the music even with the door open — the beds came down 7 dB, the music's voice up 2, the right call's chime up 2.

## THE BOTS (500 seeds a bot, the night's own house rule; `node scripts/bouncer-sim.mjs --seeds=500 --houses=1`)
| who | lasts p10 · p50 · p90 | guests p10 · p50 · p90 | ends: 3 strikes · the clock · 30:00 | first 20 guests ≤ 1 strike |
| --- | --- | --- | --- | --- |
| `ace` | 9:08 · **24:02** · 30:00 | 439 · **1136** · 1426 | 67.2 % · 0 % · 32.8 % | **100 %** |
| `sharp` | 3:15 · **6:48** · 14:05 | 139 · **286** · 591 | 100 % · 0 % · 0 % | **99.6 %** |
| `decent` | 1:41 · **3:22** · 6:10 | 63 · **129** · 233 | 100 % · 0 % · 0 % | **98.4 %** |
| `casual` | 1:29 · **3:01** · 5:27 | 46 · **96** · 174 | 100 % · 0 % · 0 % | **98.2 %** |
| `rookie` | 1:32 · **2:35** · 3:52 | 37 · **63** · 96 | 77.6 % · 22.4 % · 0 % | **95 %** |

The bar holds (rookie ≥ 90 % · casual ≥ 2:00 · the ace runs long). **Every house rule within ± 20 % of the plain night** with the
new troublemaker gate + the kind rule — the widest: rookie DECOY NIGHT −16 %, VIP RUSH −15 %, sharp PAIRS ALL NIGHT −16 % (the table:
`Downloads\NEON\bouncer-shots\package-1\bots-table.md`). The card's wait is off the run's clock: a night is 2 s shorter on paper.

## CALLS I MADE (yours to overrule)
- **A swipe commits AS IT CROSSES a quarter of the width** (the finger still down), not at the lift: the shift clock is running.
  A flick short of it commits at the lift (≥ 0.5 pt a ms over its last ~40 ms, ≥ 28 pt travelled).
- **A tap is its LIFT now** (under 10 pt of movement, within 0.5 s) — a swipe can not be told from a tap at the press. A hold longer
  than half a second without moving calls nothing (a way to back out).
- **The card's button has its slot from the first frame** (LOOK AT THEM… over a bar that fills, then GOT HIM in its place): the card
  never jumps. GOT THEM for DOUBLE TROUBLE. The reminder is "REMEMBER — ALWAYS TURN THEM AWAY" (one line at 390).
- **The card is the PAGE's, before the run's tick 0** (`TUNE.intro` 1): the replay and B3's judge never see the wait. B4's room will
  want a shared countdown instead (everyone works the same clock).
- **A combined rule and SAME AS LAST count as ONLY-kind** (they name who gets in): on a NO night neither comes before guest 40, and
  the first combined rule is sign 5 instead of sign 4.
- **The first rule's beat gets the sting + the buzz-on too** (every beat sounds the same).
- **Time-up also plays when the 30:00 ceiling closes the night**; three strikes play no more than the third thud.
- **The tick is the CLOCK's:** only while it runs (a guest at the rope, uncalled), on each whole second from 10 to 1.
- **Loops are decoded at 22 – 32 kHz** (stereo, as you asked; ≈ 45 MB decoded in all instead of ≈ 57).
- **A guest who shows a raised wrist / a held thing leaves on their standing frame** (a slide + a fade) until PART 2's reactions.

## THE REVIEW (the fresh-eyes reviewer, as a first-time player — it decides "done")
The FEEL set (`--only=feel`: 30 live shots at 402 × 874 @3 — the card + GOT HIM + DOUBLE TROUBLE, a swipe mid-drag / snapped back /
committed, the four streak levels, a strike, the rule's beat, the troublemaker's miss card, the skateboard on every body that carries
it, a wristband walk-up in five frames, three VIP bands, three tickets) + the leave's frame strip + the 19 contact tiles of the changed
props (skateboard × 6, ticket × 6, VIP × 7): 50 rows a round. A NEW reviewer every round, your notes verbatim, told to FAIL anything
they have to squint or zoom for.

| round | FAIL of 50 | what failed → what changed |
| --- | --- | --- |
| 1 | 6 | the "swipe committed" shot was an empty rope (taken after the 0.25 s leave) · ×2's violet glow "sinks into the purple street" · Victoria's + Ellie's fist only TOUCHED the board's edge (2 shots + 2 tiles) → a hold freezes the VIEW's clock too (the shot is mid-leave) · ×2 is yellow (a flame's scale) · the grip from the hand's own skin, 4 cm in on the small fists. Its notes fixed too: a glow arc left hanging while the rope swings (no glow under a swinging rope) · the card jumped as the button came (the button's slot is there from the start: LOOK AT THEM…) · nothing showed which answer a drag was arming (the half's mark lights) |
| 2 | 2 | Rain's open, drooping hand: "fingertips only touch the edge — propped next to her, not held" (the shot + the tile) → her board stands behind her shoulder line, her hand flat on the deck. Its note: ×2 "the quietest step" → ×2's line doubled |
| 3 | 1 | ×3 "another colour than ×2 but not HOTTER — the same stripe" → the SIZE carries the order: every level's line + halo at least 1.4 × the last |
| 4 | 2 | Rain's board behind her shoulder line: "her whole arm lies flat IN FRONT of the deck — parked behind her arm, not held" (the shot + the tile) → the board in FRONT of her arm, its edge 5 cm inside her hand: her fingers + half her palm over the deck's edge, as Snow's + Jay's. The streak's four levels PASS ("easy to rank by size") |
| 5 | 1 | the tile of Victoria's ticket: "her hand is IN FRONT of the ticket and covers the middle of its face, and the orange ticket sits right on her orange hair" → a fit lifts her ticket in the fingers, out from the head (`bn_guest.py` CAST `ticket: up / out / fwd`): its face whole over the dark street, her hand on its lower corner. Rain's skateboard PASSES (the shot + the tile) |
| 6 | 3 | ×2 "only a recolour of the same thin stripe — no halo, the same footprint as ×1" (its orange halo sank into the red rope) · Victoria's skateboard, the shot + the tile: "her whole hand and wrist sit in FRONT of the deck's edge — parked behind a raised fist, not gripped" → ×1 is a hairline, ×2 a band in a bright YELLOW halo that spills past the rope · Victoria's board comes 3 cm towards us, its edge 5 cm inside her hand (`fore`): her fist over the deck's edge, her wrist behind it. Victoria's ticket PASSES |
| 7 | 2 | ×3 "the same thickness as ×2 with only the colour swapped — yellow even reads hotter than pink" · the gold band on Phil: "against a peach-yellow flowered shirt and pale skin it reads as part of the sleeve" → every level is TWICE the last (line + halo), ×3's core a pale pink, lighter than ×2's yellow · the gold is never lifted toward white (a lit band came out cream) and has a dark line round it, inside its glow, as the ticket has. Victoria's skateboard PASSES (the shot + the tile) |
| 8 | **0** | 50 of 50 PASS — "the owner's four complaints: fixed" |

Your four complaints, in round 8: the gold band + the tickets PASS on every shot and all 13 tiles · the card PASSES (a big picture,
the traits named, the button's slot, no jump) · the skateboard PASSES on all six bodies + six tiles ("no hand passes through the
deck, no board floats away from the hand, no face is covered") · the band PASSES on every walk frame + the leave's strip. Eight
rounds because every new reviewer failed something the one before had passed as "weak" — each of those is fixed above, not argued. The verdict tables:
`Downloads\NEON\bouncer-shots\package-1\verdicts\round-1 … .md`.

**What they kept saying that is NOT a fail (yours / PART 2's / B2b's):** the STREAK ×n in the HUD is tiny (the rope carries it) · the
sign's box is an empty dark panel while a rule's beat is up ("as if a picture failed to load") · the TURN AWAY / LET IN marks stay
drawn under the troublemaker's card and look live · the house rule's mark on the sign is never explained · the miss card's "COWBOY
HAT → LET IN" can be read as what you did or what was right · the leaving guest fades through a grey queue figure (a double
exposure for a moment) · the ticket is "a card with !! on it" (no notch / tear line; the sign's picture says ticket) · fingers cover
up to half of Victoria's ticket · the VIP band is small on Ellie's thin wrist, and on Phil it is "a flat tilted square, more a gold tag
than a band" · the raised forearm "dangles" under the hand (the raised pose) · every skateboard has the same deck and is held the same way (upright, by one edge — nobody carries one under an arm) ·
Victoria's closed fist is "against the board's edge — stuck to her knuckles more than gripped" (a weak pass: a finger pose is
Blender work) · ×1's cyan line "reads as trim on the rope rather than a glow" · nothing on a play screen says a gold star always
gets in · the HUD's three empty boxes + the small bar by STREAK are unexplained · Rex stands at 0.78 × with a board (THE FIT).

## THE TESTS THIS PASS RAN
All on the beelink: a plain `scripts/serve.mjs 5173` (this pass's; the lab makes zero server calls) and, for THE PAGES LOAD, this
pass's own emulators + `serve.mjs 5176 --emu`.
- **Unit** (`node tests/unit.mjs`): **3,709 / 3,709** on the final tree; the four bouncer files **56 / 56** (the sound's own:
  `tests/bouncer-sound.test.mjs`, 11 tests — the event log over 120 bot runs, the player on a stand-in engine, the door, the bed, the
  loudness table against the files on disk).
- **THE AUTOMATIC CHECK** (`fit_check.mjs`): 131 body × prop pairs, 0 wrong — after every pack. **THE REVIEW:** eight rounds to 0 FAIL.
- **The lab E2E** (Chromium, the final tree): load · pack · grey · read · cards · input · run · replay · layout · cover · miss · beat ·
  clock · walk · swipe · streak · sound + `webkit` **427 / 427** (SOUND: every sound's starts = its cues, in the real page, by real
  touches; the mute by the real button; SWIPE: a tap, a swipe, a flick and a key on each side, never a double call; STREAK: the glow's
  area a level 18,932 → 40,217 → 78,741 device px; WALK: a band on the wrist every frame, `offRef` 0; WEBKIT: 23 of 23 .m4a decoded) ·
  `shots` **144 / 144** (72 files at 390 · 402 · 430 · 1440) · `feel` **45 / 45** a round (the review's 30 shots) · `capture`
  **7 / 7** (68.2 s WITH SOUND: −20.3 LUFS, peak −4.3 dBFS, range 6.1 LU — the door opens and shuts) · `speed,alloc` **10 / 10**,
  alone on a quiet machine (60.0 fps at 4 × CPU, 0 of ~1,170 frames over 20 ms, both nights; the lab's own objects 0.6 KB / s).
- **THE PAGES LOAD** (`kit/page-loads.mjs`, Chromium + WebKit, the emulators): **26 / 26**.
- **THE SIM** (500 seeds, the night's own house rule): above. `gh run list` at the pass's start: all green.
- **Reds met on the way** (each fixed at its cause, none carried): a decoded AAC loop's seam judged against zero (its two laps never
  decode alike — judged against the sound's own steps) · "every LOOPING source is a bed" (the loops are one bed now) · a `/*` inside
  a line comment ate a file's imports in the source tests · the tick's cue read the wrong clock · the club's level stale when the
  music restarts · WebKit asked for 23 files at once (12 never started) and a short file never reaches `canplaythrough` · GOT HIM
  got no `click` from a touch inside the stage · the kind rule's test too strict for a combined rule · a flick sent a touch a round
  trip · the streak check after the view's clock froze under a hold (`__bn.skip`) · CLAUDE.md over its size line · `pack.py`: Windows
  refused the manifest's open once AFTER the atlases were written (the manifest is written under a few tries now) and a name I
  shadowed in the cuff's halo · `file-hashes.json` after every asset / js change.

## THE INBOX · THE CLOUD · THE SERVERS
- **THE INBOX** (`Downloads\NEON\ADDONS.md`): read at the start, after each group's commit and before the final tests — nothing
  addressed to THE BOUNCER arrived (the file never changed: 311,119 bytes). This pass's OPEN FOR BEN is appended there.
- **THE SERVERS:** every server this pass started is stopped by PID (the plain serve on 5173, the emulators + `serve.mjs 5176
  --emu`); the owner's preview server on :5190 was left running. No Blender, no browser left.
- **THE CLOUD:** the tagged push `71a17648` — **tests: green** (the unit + whole-match sims' five jobs, the rules + `/api` + smoke job;
  9 m 30 s) · **deploy-watch: green** · harbor: skipped (a game pass). One cloud run. Live: `/bouncer-lab` serves the new view +
  the sound files.
