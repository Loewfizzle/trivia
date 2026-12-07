# SIDEWAYS — PASS 5B: THE MUSIC + CAMERA FEEL (Dec 6 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged. Nothing here changes the rules (still v6), the score or the boards.
The owner's notes: `docs/games/plan.md` "SIDEWAYS — after GO-LIVE (Dec 6)". The game's page: `docs/sideways.md` "PASS 5B".

## THE GROUPS
| commit | group | what |
| --- | --- | --- |
| `402b8774` | Step 0 | the owner's notes in plan.md; `lab-export.mjs` (226 marks, no open FIX) |
| `a6b195b1` | 0 — THE BLANK SCORE | its own cause (the HUD left off over PLAY AGAIN) · THE LOST CONTEXT (a whole rebuild) · THE LEAKS · the lab's `gl` section + `e2e-sideways-rematch.mjs` |
| `9f2e2d69` | 1 — THE END SCREEN = FREEFALL's | the dimmed scene, the keyed DRIFT logo, the board under the stats, no place line, two short tiers · e2e-endboard's `safari` section |
| `f5d93433` | 2 — THE QUICK FIXES | THE TILE = the CHEVRONS mark · THE BOARD's tab after FREEFALL's · the streak's rhythm pops silent, ONE whoosh a level |
| `194750ff` | 3 — THE MUSIC | the build (mono 32 kHz, padded, levelled) · the player (drive-music.js) · `ownMusic` · the credits · the lab's `music` section |
| `5947bfca` | 4 — CAMERA FEEL | GEAR UP's zoom-out kick · a near miss's shake · NUCLEAR's pull-in · the lab's `feel` section |
| the close (top) | 5 — TESTS + DOCS | the song's voice a BED · the per-game budget 29 → 31 modules · the docs · this log (the ci tag) |

THE ADD-ON INBOX: read at the start, after each group's commit and before the final tests — nothing addressed to this pass arrived.

## GROUP 0 — THE BLANK SCORE (before → after)
| what | before | after |
| --- | --- | --- |
| the score's own pixels, solo PLAY AGAIN 1 – 10 (the cartridge) | **0** each (the HUD left off) | **4,776** each |
| … after a context loss + a restore (the lab, the old code's own restore) | **0** (was 4,483 before the loss) | **4,062** (rebuilt) |
| … after a loss never given back | the page drew nothing more | rebuilt 1.5 s later, the run ticked on (440 → 537) |
| GPU textures over 8 re-bakes (sizes) | 33 → **75** | 38 → **38** |
| live WebGL contexts over 5 match REMATCHES (two phones) | old ones left for a collection (no forceContextLoss) | **1** live of 6 made, every time |

**The cause the brief did not name:** the chat's read (lost context + emptied canvases + leaks) was real and is fixed, but the score went
blank on EVERY run after the first solo PLAY AGAIN for a simpler reason — `screen.js#showFinal` turns the GL HUD off and nothing turned it
back on; the console's INSTANT AGAIN keeps the warm stage. Found by the new rematch test on its first run.

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **THE RHYTHM POPS keep their LOOK, lose their SOUND** (the brief: the sounds normal, the visuals still build) — the pop flash is part of
  the look building; a silent flash. **A level reached = the whoosh** (the existing near-miss sample, lower a level) — one short sound,
  never a backfire.
- **No place line in a match's body** — FREEFALL's body has none (the block's TOP 3 + its YOU line say it); "EXACTLY FREEFALL's layout".
- **The end screen's logo KEYED** off its black (an alpha copy baked from the title's crop) — FREEFALL's lettering sits on nothing; the old
  dark plate read as a box over the dimmed scene. The share card keeps the full-size original.
- **THE MUSIC mono at 32 kHz** — the song is decoded whole to loop on the sample: 12 MB for 96 s, where stereo at 48 kHz would hold 37 MB
  beside the 3D scene on an iPhone (JAYWALK's page was killed for memory at ~40 MB of pixels). 128 kbps as the brief asked.
- **Both looks at −16 LUFS** (the night deck the game's mix was set against sat at ~−16; the old DAY deck was a hot −8 to −6), the night
  tracks −0.5 dB more. **The end screen's level 0.3** (about −8 dB under the run's 0.72).
- **A cartridge key `ownMusic(game)`** (contract.js) — the console otherwise plays its victory fanfare over a song still playing under the end
  screen; THE DROP's `ownMusic` row field was the pattern.
- **The camera's sizes:** GEAR UP 6.5 % further (0.6 s) · NUCLEAR 7.5 % in (0.8 s) · a near miss 0.32 m (0.6 s cooldown) — "subtle".
- **The site's Reduced effects** turns CAMERA FEEL off too (with reduced motion + the calm camera).
- **The per-game budget 29 → 31 modules** (the music's player + its generated numbers; 447 KB under the 450 line).

## THE FINAL RUN (the Beelink — this pass's own emulators + `serve.mjs --emu`, restarted before the browser runs; one suite at a time; logs `Downloads\NEON\sideways-p5b\logs\`)
| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,408 / 3,408** (the close's three pins fixed: the budget, the preload graph, the song's voice a bed) |
| `sideways-lab.mjs --only=load,run,out,fx,streak,sound,music,feel,gl,camera,speed,alloc,p5` | **351 / 351** — SPEED 60 fps, 0 frames over 20 ms at 4× CPU (night + day, real car + box) · MUSIC × SPEED 60 fps, 0 of 1,181 over 20 ms, nothing compiled or decoded |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v6, 240 seeds) | **16 / 16** |
| `sideways-match.mjs` | **23 / 23** |
| `e2e-sideways.mjs` | **32 / 32** — + THE MUSIC: the game's own player, the console silent, the phone's MUSIC OFF = the song never fetched |
| `e2e-sideways-match.mjs` | **86 / 86** — the bodies FREEFALL's (no place line), the places = the block |
| `e2e-sideways-rematch.mjs` (new) | **26 / 26** — 10 solo PLAY AGAINs + a lost context mid-run · a match + 5 REMATCHES |
| `e2e-endboard.mjs` (every game; + sideways, + `safari`) | **384 / 384** |
| `e2e-smoke.mjs` | **36 / 36** |
| harbor `ONLY=room,cartridge,tapfit` | **57 / 57** |
| `rules.test.mjs` | **122 / 122** |
| `server.test.mjs` (/api) | **86 / 86** |

During the work: the lab's `sound` section went red once in three runs on "the pop-up headlights heard, not played" — the first tap's own
unlock race (the sound noted before the context ran); green twice after on unchanged code, and in the final run.

## THE SHOTS (`Downloads/NEON/sideways-p5b/`)
`endscreen/` (before · r1 · r2 · e2e: SIDEWAYS beside FREEFALL at 390 × 650 / 402 × 690 / 430 × 746 / 375 × 667 / 390 × 844 / 430 × 932, solo +
match, night + day — the `pair-*.png` side by sides) · `e2e/golive-counted-end.png` (the REAL cartridge's counted end: the dimmed scene, the
keyed logo, the board under the stats) · `tile/cards-side-by-side.png` (SIDEWAYS · FREEFALL · JAYWALK cards, night + day) · `gl/` · `rematch/`
· `music/` · `feel/` · `lab-final/` · `endboard/` · `smoke/` · `harbor/`.

## OPEN FOR BEN (by ear / by eye on the phone — measured here only)
1. **THE MUSIC:** night-drive vs its backup (`?music=b`) and day-drive vs its backup — pick by ear; the level (both looks at −16 LUFS — the
   old DAY deck was ~8 dB hotter, so the day music sits quieter than before); MONO (the memory call).
2. **CAMERA FEEL's sizes** (GEAR UP 6.5 % out · NUCLEAR 7.5 % in · a near miss's 0.32 m shake) — subtle by design.
3. **The streak's level sound** = ONE whoosh, lower a level; the rhythm pops' flashes kept, silent.
