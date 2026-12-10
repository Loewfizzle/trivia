# SIDEWAYS — PASS 7B: THE COP CHASE + NO JUMP CAMERA PULL-BACK + ONE FRESH BOARD (Dec 9 2026 · the Beelink · Opus 5.5)

The owner's picks: `docs/games/plan.md` "SIDEWAYS — 7B: THE COP CHASE (Dec 9)". The game's doc: `docs/sideways.md` "PASS 7B".
Every shot, log + probe: `Downloads\NEON\sideways-p7b\` (never the repo). **RE-PUBLISH: NO** — `database.rules.json` did not change (the new
cause 'cop' + the board id are never validated by the rules). **Rule set v11** (THE COP CHASE) — only v11 ranks, on **ONE FRESH BOARD**
`sideways-v11`; v10 and older are judged by their own tables, paid, never ranked. SIDEWAYS is LIVE: nothing was written to the live site (the
lab's marks were READ — `scripts/lab-export.mjs`: 226 marks, no open FIX). The add-on inbox: no entry for 7B (read at the start, after each
group, before the final tests).

## THE ITEMS
| item | done | how |
| --- | --- | --- |
| **NO JUMP CAMERA PULL-BACK** (Group 0) | ✓ | `view.js` — 7A's run-up camera move removed (the normal camera through a jump; the flight's lift + the thump stay) |
| **THE LANE CALL** (Group 0) | ✓ | `view.js#placeArrows` (≤ 18 chevron arrows in the ramp's lane from `JUMP.callT` 2 s before the ramp — neon in the pair by night with a pulse up the lane, bold paint by day; ALWAYS drawn, nothing compiled) · the GL HUD's "▲ JUMP" marker at the top edge over the ramp's lane (`hudgl.js` — `HUD.jA` · `jX`) · `course.js#laneCallAt` · `tests/sideways-lanecall.test.mjs` (500 seeds × every stage) |
| **THE CHASE IN THE ENGINE** (Group 1) | ✓ | `tuning.js#CHASE` + `TUNE.chase` (v11) · `traffic.js#chaseCop` (the same cop for every phone: a pattern number + the road) + the trigger at the pass · `engine.js#chaseStep` (THE GAP, BUSTED = `WHY_COP` 3, ESCAPED at the bridge) · `streak.js` (+3 on an escape · `scrapeGap` shared) · `logic.js` ('cop' — "BUSTED") · `proof.js` (RANKED + MATCH_RULES = v11) · `course.js#jP` (a planned jump stage never chases) |
| **THE SIM** (Group 1) | ✓ | `scripts/sideways-sim.mjs` counts chases · escapes · busts; the tuning probes (`probes\chase.mjs` — every bot from stage 4) |
| **THE CHASE ON SCREEN** (Group 2) | ✓ | `view.js#CHASER` (he follows YOUR line behind you, eased; off the lit car's place; the peel; the ram; closes up along your line to stay in view) · `cars.js#CHASER_BAR` (his hard red / blue bar in both looks + its spill; the chase cop drawn as the cop car; the lit car hidden; a rival's cop faint) · `hudgl.js#GLOW` (THE CLOSING GLOW) + ESCAPED! · `fx.js` (`chase` · `escape` · BUSTED's burst at your tail) |
| **THE SOUND** (Group 2) | ✓ | `build-sideways-assets.py` (whoop · whoop-b · siren-loop — padded · siren-fade; matched levels) · `sfx.js` (THE SIREN's own loop, louder as he closes; the music ducked; `?whoop=b` · `?sirenfade=1`) · the credits (CC0) on the served pages + the lab |
| **HOW TO PLAY** (Group 2) | ✓ | two lines + two drawings (`js/ui/help.js`) |
| **ONE FRESH BOARD** (Group 3) | ✓ | `sideways-v11` (`core/boards.js` · `match-report.js#SW_BOARD` · `lines.js#BOARD` · `api/report.js`); `sideways-v7` RETIRED (rows kept, never shown, never written); `sw:best11` · `sw:play:best11` |

## THE DECISIONS MADE IN THE PASS (obvious calls — named)
- **A chase cop may be laid as an SUV, a sports car or a cop car** (DRAWN as the cop car): only ~2.3 cars are met a stage and a third of them
  cops — a cop-only rule gave a chase on 8 – 15 % of the stages without a jump. The SUV / sports boxes are SMALLER than the cop model, so the
  look can only forgive (never the van — its box is longer than the cop model; never the semi).
- **The chase window = 2 … 7 corners still to come** at the pass point, and **THE GAP starts at 350 + 130 a corner to come** — a longer chase
  starts further back, so a 2-corner chase and a 7-corner one ask about the same of a driver.
- **THE GAP is a rule only** — the chaser on the screen is the view's (his place never touches a rule; he drives through traffic).
- **The siren loops the padded MP3** (the game's own loop method — the build decodes it gapless with ffmpeg and pads it): seamless on every
  browser, so the OGG was not needed (no Safari proof asked for).
- **The light bar + THE CLOSING GLOW flash 2.6 times a second** (red · blue in turn — under 3 a second); reduced motion = steady.
- **In the sharpest corners the chaser rides the screen's edge** (the camera's lead puts YOUR car ~11 % from a side; right behind you he is at
  the edge for about a second) — he closes up along your line (never nearer than 4.9 m) to stay in view; the check allows the edge.
- **A rival's chase shows as its cop's bar only** (faint, behind its ghost) — a whole see-through cop car a rival is not drawn.
- **`?chaseon=1`** (THE LAB only): a chase pinned on — for the speed run + the look's shots.
- **The per-game budget** sideways 550 → 620 KB (a named raise in `game-budget.json`).

## THE NUMBERS (local, the Beelink)
| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,470 / 3,470** (the final run) · + `tests/sideways-lanecall.test.mjs` (500 seeds × every stage, 5,183 jumps — the first arrow on the screen ≥ **2.59 s** before the ramp) |
| THE SIM (200 seeds, v10 → v11, p50 s · corners) | THE ACE never out **200 / 200 + 200 / 200** (the hardest road) — **212 chases, 0 BUSTED** · great 122 · 52 → 120 · 52 · decent 70 · 29 → 70 · 29 · first 28 · 11 → 28 · 11 · novice 12 · 5 → 12 · 5 · replay = live 200 / 200 every skill |
| THE CHASE's escape rates (from stage 4 — the probe; of the chases the cop DECIDED) | **great 95 %** (130 chases) · **decent 89 %** (81 — 60 % of all its chases: the rest crashed on their own first) · **first-timer 21 %** of its chases escaped (33 — from stage 3) · the ace 100 % |
| the lab `--only=jumps` | THE LANE CALL: the first arrow on the screen **3.98 s** before the ramp at stage 4 · **3.68 s** at 40.5 m/s · the ramp in the NORMAL view **1.05 s** before the lip · the zoom FLAT through the run-up (0.00 %) · the JUMP marker up ~175 frames before the lip · 40 → 40 programs |
| the lab `--only=chase` | a real chase (seed 18 from stage 4: lit at 26.8 s, ESCAPED after 12.3 s) — the chaser behind the car on the screen, never nearer than 4.9 m · THE CLOSING GLOW · ESCAPED! + the peel · BUSTED (forced): the ram to 4.4 m in 0.2 s, "BUSTED" · nothing compiled |
| the lab — load · input · thumb · fx · sound · corner · streak · glow | green (the counts moved: 28 built sounds, 31 decoded; the night's draw-call line 50 → 52 — THE LANE CALL's arrows + their glow twin, always drawn) |
| SPEED, 4× CPU, the hardest road | **60.0 fps, 0 of 1,172 frames over 20 ms** (night + day, real car + box) · **in a pinned chase** (`?chaseon=1`): **60.0 fps, 0 of 1,172** · 52 / 42 draw calls · heap +1.9 – 2.9 MB in 20 s |
| sideways-cross (v11, 120 seeds) | **19 / 19** — Node = Chromium = WebKit |
| e2e-sideways (FAST) | **34 / 34** — a v11 run ranks on `sideways-v11` |
| e2e-sideways-match (A + B + C) | **127 / 127** (14.8 min) |
| e2e-endboard (GAMES=sideways) | **58 / 58** |
| rules · /api (fresh emulators, after the browser E2Es) | **122 / 122** · **87 / 87** (THE FRESH BOARD case: v6 + v8 + v9 + v10 paid, never ranked; a v11 run ranks on `sideways-v11`; the retired `sideways-v7` never written) |
| the lab's FX day `gear` check | its tick equality loosened to ≤ 1 (a frame that steps two ticks at the GEAR UP names the frame's tick — red 2 / 2 runs after 7B, green before); re-run after: **63 / 63** |

## THE FOLLOW-UP (the owner, after the push): the ramp's arrows pointed backwards
The 7A ramp's painted chevrons had their tip at the BACK of the ramp (THE LANE CALL's arrows already pointed forward — measured: every
arrow's tip faces the ramp). Flipped in `view.js#RAMP_F` — the tip now points up the road toward the lip, the way traffic goes; checked by
eye at 390, day + night. The lab `--only=jumps` 33 / 33 after; shots `Downloads\NEON\sideways-p7b\ramp-fix\`.

## OPEN FOR BEN
- **Nothing genuinely new to decide.** By eye + ear (only your phone can say): THE COP CHASE at real size — his bar + the spill, THE CLOSING
  GLOW, ESCAPED!, the ram — shots `Downloads\NEON\sideways-p7b\lab\` (`chase-7b-*`) + `chase\`; THE LANE CALL — `jump\` (`jump-7b-*`). The
  whoop (`?whoop=b` = take B) + the siren's fade at the bridge (`?sirenfade=1` — off by default). Dials: `tuning.js#CHASE` (the gap) ·
  `view.js#CHASER` (his distance) · `cars.js#CHASER_BAR` · `hudgl.js#GLOW` · `sounds.js#MIX` (`whoop` · `siren` · `musicChase`).
- **Calls to overrule:** a chase cop may be laid as an SUV / sports car (drawn as a cop) · chases on about every other stage without a jump ·
  the gap 350 + 130 a corner to come · in the sharpest corners he rides the screen's edge · a rival's chase = its cop's bar only · the bar +
  the glow flash 2.6 a second.
- **THE FRESH BOARD is live with this deploy:** `sideways-v11` starts empty; the old `sideways-v7` rows stay in the database, hidden.
