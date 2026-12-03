# LIGHTS OUT — P4: CORE RULES (Dec 3 2026 — the real game on the gray box; the cards are stubs, the look comes later)

Every rule of the run now lives in the deterministic integer engine (`js/games/lightsout/engine.js` + `tuning.js`): same inputs → same hash
on every phone and in the server's replay. The lab plays it; the server judges it. The game's doc: `docs/lightsout.md` "THE RULES (P4)" ·
"THE BOARD" · "THE SIM" · "THE NUMBERS — P4".

**RE-PUBLISH: NO** — `database.rules.json` is untouched. THE DROP-OUT RULE's 8 s is the phones' own give-up time; the rules' floor (3 s of a
seat's silence before a marker is taken) is unchanged and still holds. The gun + the card pick travel as input bytes in chunks the rules
already take. The lab's switches never reach the real database (a local run; the rules refuse `meta.lab` anyway).

## OPEN FOR BEN
1. **WALKING INTO AN ALIEN HURTS** (5, at most twice a second) — a rule this pass ADDED (the prompt lists each alien's attack; it does not
   say touching one costs health). Without it a trooper walks through the horde for free: the sim's bots finished ten waves having lost
   16 health. It is the spike's old touch rule, softened; `ALIEN.touch: 0` in tuning.js turns it off. Keep, or off?
2. **THE BRUTE's look:** the re-pack made it whole (nothing is missing at game size), but in the AIM close-up the shoulder → cannon is still a
   stretched trunk and the collar a wrinkled mass — that is the rig, not the slimming. Keep it, or the replacement model when Grok is back?
   (THE OVERLORD is fixed.)
3. **THE HOLD's lines** (wave 26 · the overlord beaten untouched · a stick that turns 9 + times a second) are set from the sim's bots only.
   Play a few runs: the end card prints "your stick: N turns a second" — tell me your numbers and the lines get set from a real thumb.

## WHAT WAS BUILT
- **Step 0** — the owner's Dec 2 decisions → `docs/games/plan.md` "LIGHTS OUT" (P3 passed; the starting gun; a wave ends when cleared; THE
  DROP-OUT RULE; THE BRUTE'S WARNING; the run as locked; THE ENDLESS RULE + THE CEILING) + the card lab export (0 open FIX marks).
- **Groups 1 + 2 + 3 — THE RULES** (`engine.js` · `tuning.js`; every rule a seeded test — `tests/lightsout-engine.test.mjs`, 26 tests):
  - the rooftop: two roofs, the gap + its railings, THE WALKWAY (shut until wave 4), solid cover that stops slugs + line of sight;
  - THE TROOPER + THE GUNS: auto-aim with line of sight, the lock-on until its alien dies or leaves range; RAILGUN (a slug through a line) ·
    LASER (a beam on the closest) — 50 a second each; the stat rows; the gun pick as an input byte in the opening;
  - THE ALIENS: all through the beam at the active points in the seed's order; the walker's swipe, the swarmer's packs + lunge, THE BRUTE'S
    WARNING + stomp (from wave 5), THE OVERLORD (land · drift · SLAM · CAST · the half-health phase · its health for every phone); they walk
    round cover and push apart; counts by players (arrivals that much faster), the 64 cap;
  - THE RUN: a wave ends when cleared → the heal, THE PICK (3 cards from the seed, simultaneous, 10 s; solo no timer; 6 stub cards), the
    breather; wave 4 THE WALKWAY · 7 THE CRASH · 8 THE BLACKOUT (an event) · 10 THE OVERLORD → LIGHTS ON · OVERTIME (steeper every wave, the
    overlord every 5th) · CALL IT A NIGHT · THE CEILING;
  - DOWNED (crawl, 15 s bleed-out, the 3 s revive at half health), solo's SECOND WIND; THE DROP-OUT RULE (the lockstep's AWAY byte after
    8 s: protected, not counted; a chunk can not ask for it); TEAM SCORE = the wave reached + the three awards;
  - the bot plays the real run (the gun, the pick, every telegraph, the revive) — `bot.js`; **THE SIM** — `scripts/lightsout-sim.mjs`;
  - the server half: `api/_lib/lightsout.js#loJudge` (the board row a run WOULD write: `lightsout-solo` / `lightsout-team`) + `hold.js` (A
    SEAT IS NOT A PLAY · THE COPYCAT · THE HOLD). The switch stays OFF.
- **Group 4 — THE LAB + THE BOSSES' LOOK FIX**
  - `/lightsout-lab` plays the real run: YOUR GUN on the start screen, PLAY SOLO, HOST / JOIN, PRACTICE (a LOCAL run — `lab-local.js` — with
    0 – 3 bots, a wave jump, GOD); THE PICK's sheet, THE OVERLORD's bar, the end card with the awards; the gray-box view draws every
    telegraph in red, the laser, THE BLACKOUT. `?wave=N` · `?god=1` · `?local=1` · `?gun=` · `?skill=-1`.
  - the brute + the overlord re-packed at their FULL delivered mesh (7,643 / 14,503 triangles; 215 → 310 KB · 310 → 437 KB; all seven
    1.13 → 1.34 MB), the brute's AIM 15° up (the packer's `tilt`); before / after shots; the models lab's `?count=` to 128 + the count sweep.
  - the state on ONE memory block: a snapshot is one copy (the deepest rollback at the cap: 1.7 ms at a 4× CPU throttle — the line is 2).
- **Group 5 — PROVE + DOCUMENT**: below.

## THE CALLS THIS PASS MADE (each follows the prompt, the plan or a pattern the project already uses — yours to overrule)
1. **The gun + the card pick ride in the input byte** (the half that is a lock-on in a wave = the gun in the opening, the card in THE PICK):
   no new database field, no rules change, and "a refresh keeps it" comes free — the log is replayed.
2. **AWAY is the lockstep's own byte (255)** — a chunk that carries it is read as STOP. Otherwise a modified phone could ask to be protected.
3. **THE DROP-OUT's 8 s lives in the phones** (`NET.giveUpMs`); the rules keep their 3 s floor. RE-PUBLISH stays NO.
4. **SOLO has no pick timer** and **CALL IT A NIGHT** exists — both are the plan's (Dec 2), not this prompt's; built as written there.
5. **A wave heals + 20** to whoever stands (a tuning number, `WAVE.heal`) — "a short breather" made felt; P5's to keep or drop.
6. **The lab's `?wave=` / `?god=` run LOCALLY** (PRACTICE): "lab only, never on THE BOARD" is then true by construction — nothing leaves the phone.
7. **THE BOARD stops at the verdict.** The prompt says "wire THE BOARD"; the site's boards take only games in `config.js#GAMES`
   (`boards.js#GAME_BOARDS`; `tests/profiles.test.mjs` pins the lists equal) and FREEFALL's credit path needs a room + a night record.
   LIGHTS OUT has no GAMES row, no cartridge, no room yet (P8 / P9). So: the server replays + judges every run and answers the row it
   WOULD write, with THE HOLD + THE COPYCAT; the write (the `pstats` transaction, `lb/`, XP, `ffheld/`, /admin's HELD LIST) lands with
   the GAMES row. Named in docs/lightsout.md "THE BOARD".
8. **THE COPYCAT, for a lockstep room** = a seat whose moves are another seat's a tick or two later (every phone sees every byte). The other
   games compare runs; here the run is shared, so it compares the seats' input logs.
9. **The bots got a reaction time** (a telegraph is seen after 0.25 s) and look every other tick — still sharper than a person; said so
   beside the sim table.

## FOUND ON THE WAY (the sim found each; all fixed in this pass)
- **A brute stuck behind a vent for 25 minutes** (10 % of solo runs sat at THE CEILING in wave 5): an alien pushing straight at cover never
  got round it. → the side-step rule (along the face that stopped it, on its goal's side, until the way is free). 0 stuck runs in 2,000.
- **The horde could not touch a moving trooper**: the sim's bots lost 16 health in ten waves. → touch damage (OPEN FOR BEN 1), bigger +
  faster waves sized by a health budget.
- **Team waves lasted twice as long as solo** (the overlord at 17:40 with four): more aliens at the same gap. → arrivals scale with the team.
- **Teams never died in OVERTIME** (most 4-bot runs reached 30:00). → OVERTIME climbs + 60 % health and + 25 % damage a wave.
- **A CAST's pack waited behind the wave's own gap and came in two pieces.** → it comes whole, at once.
- **The lab's local database gave two bots the same seat** (found by the first browser run). → a seat is taken with the counter there too.
- **The deepest rollback cost 2.4 ms at 4× CPU** on the new engine (over the 2 ms line). → the pair loop on packed arrays, one move a step,
  the state on one block: 1.7 ms. The check was not loosened.

## THE SIM (2,000 seeded bot runs, 500 a player count — `node scripts/lightsout-sim.mjs`)
| players | beat THE OVERLORD | at (p10 – p50 – p90) | wave reached p10 / p50 / p90 / best | run length p50 / p90 | at THE CEILING |
| --- | --- | --- | --- | --- | --- |
| 1 | 99 % | 9:11 – 9:37 – 10:19 | 12 / 14 / 15 / 17 | 14:31 / 16:29 | 0 |
| 2 | 100 % | 9:22 – 9:43 – 10:05 | 13 / 14 / 15 / 17 | 15:28 / 17:09 | 0 |
| 3 | 100 % | 9:32 – 9:48 – 10:07 | 15 / 15 / 18 / 20 | 17:51 / 21:36 | 0 |
| 4 | 100 % | 9:51 – 10:08 – 10:27 | 15 / 16 / 18 / 20 | 20:06 / 23:56 | 0 |
The 9 – 11 minute target is met. The bots are SHARP (they dodge every telegraph a quarter of a second in), so "99 – 100 % beat it" says the
run is fair and nothing is stuck — not that it is easy for a person. The balance is P5's.

## THE MODELS (the numbers in full: docs/lightsout.md "THE NUMBERS — P4")
- THE OVERLORD: fixed (the eye, the chest, the cape whole). THE BRUTE: whole; still rough in the AIM close-up (the rig).
- 64 · 80 · 96 · 112 · 128 aliens by night at 4× CPU on the Beelink's Chromium: 60 fps at every count (1 % low 59.2 – 59.5; one hitch in
  one row, clean on two re-runs); 32 draw calls whatever the count. **Where it breaks: not found up to 128 here; the iPhone is not measured.**
- Shots: `Downloads\NEON\lightsout\shots\{brute,overlord}-repack-{before,after}-{day,night}.png`; the lab's: `Downloads\NEON\lightsout\p4\`.

## WHAT IS NOT BUILT (named)
- The board WRITE (call 7). · The real cards + the balance (P5). · The look (P6 / P7): the lab is circles and lines.
- The controller (`kit/gamepad.js`) — the lab keeps keys + the thumb. · A sweep of old `lo/` trees (the go-live pass).
- Two alien bodies push apart, but a trooper is not blocked by them (touching costs health instead): body-blocking would make the instant
  own trooper's prediction wrong every tick near a horde (P2's FEEL RULE).

## THE RUNS (the Beelink, this pass's own emulators + `serve.mjs --emu`)
- Unit: `node --test tests/*.test.mjs` — **3,240 / 3,240**.
- LIGHTS OUT's own: the lab E2E `lightsout-lab.mjs` — every section green (run · desync · drop · wake · away · refresh · delay · phone · feel ·
  rollback · bench · **p4** 30 / 30) · `lightsout-cross.mjs` 7 / 7 (Node = Chromium = WebKit, 400 seeds) · `lightsout-models.mjs` 23 / 23 ·
  `lightsout-packer.mjs` 6 / 6.
- The smoke test: 31 / 31. · The rules tests: 121 / 121. · The `/api` tests: 85 / 85 ("LIGHTS OUT — THE SERVER REPLAY" now also checks the
  board verdict; THE CEILING's 30:00 log: the replay 143 ms, read + replay 190 ms of the function's 15,000).
- No harbor group is touched by this pass. Every server this pass started (the emulators, `serve.mjs --emu`) is stopped at its end; the
  preview server on :5190 is left running.

## THE CLOUD
The final push (the ci tag): the tests workflow — its result is on the commit on GitHub.
